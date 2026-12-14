import { create } from "zustand";
import { persist } from "zustand/middleware";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

export const resolveTheme = (preference) => {
  if (preference === "system") {
    return darkQuery.matches ? "dark" : "light";
  }
  return preference;
};

const applyTheme = (preference) => {
  document.documentElement.dataset.theme = resolveTheme(preference);
};

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: "system", // 'light' | 'dark' | 'system'
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
    }),
    { name: "melahub-theme" },
  ),
);

// When the person chose "system", follow the OS live if it switches light/dark.
darkQuery.addEventListener("change", () => {
  if (useThemeStore.getState().theme === "system") {
    applyTheme("system");
  }
});
