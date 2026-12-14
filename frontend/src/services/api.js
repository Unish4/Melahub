import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error(
    "VITE_API_URL is missing. Copy .env.example to .env and restart the dev server.",
  );
}

export class RequestError extends Error {
  constructor(message, { status = 0, details = [] } = {}) {
    super(message);
    this.name = "RequestError";
    this.status = status;
    this.details = details;
  }
}

const toRequestError = (error) => {
  if (error instanceof RequestError) {
    return error;
  }
  if (error.response) {
    const { status, data } = error.response;
    return new RequestError(
      data?.message || "Something went wrong. Please try again.",
      {
        status,
        details: data?.details || [],
      },
    );
  }
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return new RequestError(
      "The server took too long to respond. Please try again.",
    );
  }
  return new RequestError(
    "Can't reach the server. Check your internet connection.",
  );
};

const authHandlers = {
  getAccessToken: () => null,
  onRefreshed: () => {},
  onSessionExpired: () => {},
};

export const configureApiAuth = (handlers) => {
  Object.assign(authHandlers, handlers);
};

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const accessToken = authHandlers.getAccessToken();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshPromise = null;
let refreshController = null;
let sessionGeneration = 0;

export const invalidateSession = () => {
  sessionGeneration += 1;
  refreshController?.abort();
  refreshController = null;
  refreshPromise = null;
};

export const clearLocalSession = () => {
  invalidateSession();
  authHandlers.onSessionExpired();
};

export const refreshSession = () => {
  if (!refreshPromise) {
    const generation = sessionGeneration;
    const controller = new AbortController();
    refreshController = controller;

    refreshPromise = (async () => {
      try {
        const response = await api.post("/auth/refresh", null, {
          skipAuthRefresh: true,
          signal: controller.signal,
        });
        if (generation !== sessionGeneration) {
          throw new RequestError("Session expired.", { status: 401 });
        }
        const { accessToken, user } = response.data.data;
        authHandlers.onRefreshed({ accessToken, user });
        return accessToken;
      } catch (refreshError) {
        if (generation !== sessionGeneration || controller.signal.aborted) {
          throw new RequestError("Session expired.", { status: 401 });
        }
        throw refreshError;
      } finally {
        if (refreshController === controller) {
          refreshController = null;
          refreshPromise = null;
        }
      }
    })();
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const shouldTryRefresh =
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest.skipAuthRefresh &&
      !originalRequest.retriedAfterRefresh;

    if (!shouldTryRefresh) {
      throw toRequestError(error);
    }

    originalRequest.retriedAfterRefresh = true;

    let newAccessToken;
    try {
      newAccessToken = await refreshSession();
    } catch (refreshError) {
      const refreshRejected = [401, 403].includes(
        toRequestError(refreshError).status,
      );
      if (refreshRejected) {
        authHandlers.onSessionExpired();
        throw toRequestError(error);
      }
      throw toRequestError(refreshError);
    }

    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    return await api(originalRequest);
  },
);
