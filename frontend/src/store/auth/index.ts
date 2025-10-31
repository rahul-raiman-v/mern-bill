import { create } from "zustand";
import type { AuthState } from "../../types";

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,

  login: (token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ token: null, user: null, isAuthenticated: false });
  },

  initialize: () => {
    try {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (!token || !storedUser) {
        // nothing saved → logout state
        set({ token: null, user: null, isAuthenticated: false });
        return;
      }

      // Ensure JSON is valid
      const parsedUser = JSON.parse(storedUser);

      set({ token, user: parsedUser, isAuthenticated: true });
    } catch (err) {
      console.error("Failed to initialize auth store:", err);
      // Clear corrupted data and log the user out
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      set({ token: null, user: null, isAuthenticated: false });
    }
  },
}));
