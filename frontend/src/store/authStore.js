import { create } from "zustand";
import {
  configureApiAuth,
  invalidateSession,
  refreshSession,
} from "@/services/api.js";
import { authService } from "@/services/authService.js";

let authGeneration = 0;

const applySession = ({ user, accessToken }) => {
  authGeneration += 1;
  useAuthStore.setState((state) => ({
    user: user ?? state.user,
    accessToken,
    status: "authenticated",
  }));
};

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  status: "idle",

  setSession: (session) => {
    invalidateSession();
    applySession(session);
  },

  clearSession: () => {
    authGeneration += 1;
    invalidateSession();
    set({ user: null, accessToken: null, status: "guest" });
  },

  initialize: async () => {
    if (get().status !== "idle") return;
    const generation = authGeneration;
    set({ status: "checking" });
    try {
      await refreshSession();
    } catch {
      if (generation === authGeneration) {
        get().clearSession();
      }
    }
  },

  logout: async () => {
    invalidateSession();
    try {
      await authService.logout();
    } catch {
      // Clear local session even if server logout fails.
    } finally {
      get().clearSession();
    }
  },
}));

configureApiAuth({
  getAccessToken: () => useAuthStore.getState().accessToken,
  onRefreshed: (session) => applySession(session),
  onSessionExpired: () => useAuthStore.getState().clearSession(),
});
