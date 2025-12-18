// src/store/auth.store.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Persistent Auth Store
 * Stores token + role in localStorage
 * Clears group store on logout
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      role: null,

      // Login: save to state + localStorage (persist will handle storage)
      login: (token, role) => {
        set({ token, role });
      },

      // Logout: clear everything (auth + group)
      logout: () => {
        set({ token: null, role: null });

        // Clear persisted stores we know about
        try {
          // group.store.js uses name: "group-storage"
          localStorage.removeItem("group-storage");
          // clear auth storage keys
          localStorage.removeItem("secret-santa-auth-storage");
          localStorage.removeItem("token");
          localStorage.removeItem("auth");
        } catch (e) {
          // ignore
        }
      },
    }),
    {
      name: "secret-santa-auth-storage", // key in localStorage
    }
  )
);
