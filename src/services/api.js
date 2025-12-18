// src/services/api.js
import axios from "axios";
import { useAuthStore } from "../store/auth.store";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:4000/api",
  timeout: 20000,
});

/**
 * Read token with preference for in-memory zustand state.
 * Reason: zustand.getState() is synchronous and is updated immediately,
 * while persisted localStorage may not be flushed yet when a follow-up
 * request fires (race condition during login).
 */
function readToken() {
  try {
    // 1) Prefer in-memory zustand (fast, avoids race)
    try {
      const tokenFromStore = useAuthStore.getState?.()?.token;
      if (tokenFromStore) {
        // small debug (remove in prod)
        // console.debug("[api] token from zustand");
        return tokenFromStore;
      }
    } catch (e) {
      // ignore
    }

    // 2) Try explicit token key
    const directToken = localStorage.getItem("token");
    if (directToken) {
      // console.debug("[api] token from localStorage 'token'");
      return directToken;
    }

    // 3) Try persisted zustand key
    const raw = localStorage.getItem("secret-santa-auth-storage");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const tokenFromState =
          parsed?.state?.token || parsed?.token || parsed?.value?.token;
        if (tokenFromState) {
          // console.debug("[api] token from 'secret-santa-auth-storage'");
          return tokenFromState;
        }
      } catch (e) {
        // ignore parse error
      }
    }

    // 4) Alternate key shape
    const alt = localStorage.getItem("auth");
    if (alt) {
      try {
        const parsedAlt = JSON.parse(alt);
        if (parsedAlt?.token) return parsedAlt.token;
        if (parsedAlt?.state?.token) return parsedAlt.state.token;
      } catch (e) {}
    }

    return null;
  } catch (err) {
    console.error("readToken error:", err);
    return null;
  }
}

// Attach token to every request if present
api.interceptors.request.use(
  (config) => {
    const token = readToken();

    // attach token if present, and mark request config so response interceptor knows
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
      // mark that this request had a token attached (used later to decide redirect)
      config.__hadAuthToken = true;
    } else {
      config.__hadAuthToken = false;
    }

    // DEBUG: show endpoint + whether token attached (dev only)
    // console.debug(`[api] ${config.method?.toUpperCase() || "REQ"} ${config.url} - auth:${!!token}`);

    return config;
  },
  (error) => Promise.reject(error)
);

// Global response handler: if 401, clear auth and redirect *only* if request used an auth token.
// This avoids redirecting when hitting a public endpoint that returns 401 for other reasons.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const config = err?.config || {};
    const hadToken = !!config.__hadAuthToken;

    if (status === 401 && hadToken) {
      try {
        // clear known persisted keys
        localStorage.removeItem("secret-santa-auth-storage");
        localStorage.removeItem("group-storage");
        localStorage.removeItem("token");
        localStorage.removeItem("auth");
      } catch (e) {
        // ignore
      }

      // optional: console.debug to help debug redirect loops
      console.warn("[api] 401 received for an authenticated request — redirecting to /login");

      // redirect to login (full reload)
      window.location.href = "/login";
    }

    return Promise.reject(err);
  }
);

export default api;
