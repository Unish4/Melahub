import { api, clearLocalSession, invalidateSession } from "./api.js";

export const authService = {
  register: async (payload) => {
    const response = await api.post("/auth/register", payload, {
      skipAuthRefresh: true,
    });
    return response.data.data;
  },

  login: async (payload) => {
    const response = await api.post("/auth/login", payload, {
      skipAuthRefresh: true,
    });
    return response.data.data;
  },

  logout: async () => {
    invalidateSession();
    try {
      await api.post("/auth/logout", null, { skipAuthRefresh: true });
    } finally {
      clearLocalSession();
    }
  },

  logoutAll: async () => {
    await api.post("/auth/logout-all");
    clearLocalSession();
  },

  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data.data.user;
  },
};
