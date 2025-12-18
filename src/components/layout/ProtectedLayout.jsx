// src/components/layout/ProtectedLayout.jsx
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";

/**
 * ProtectedLayout with small hydration/grace window to avoid
 * premature redirects while the auth store hydrates or a login
 * handler sets the token.
 *
 * Behavior:
 * - If token exists immediately -> allow or role-check.
 * - If token is missing BUT a persisted token exists in localStorage,
 *   show a short loading UI and give the store time to populate.
 * - After the grace period, if token is still missing -> redirect to /login.
 *
 * This avoids the create/join -> 401 -> redirect race that happens
 * when the Authorization header is missing briefly.
 */
export default function ProtectedLayout({ allowedRole }) {
  const { token, role } = useAuthStore();

  // Local state: whether we've given the store a chance to populate
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // If we already have a token, we're ready immediately
    if (token) {
      setReady(true);
      return;
    }

    // If no token in memory, check persisted localStorage for a token candidate.
    // If present, wait a short grace window for zustand hydration or login to update store.
    const raw = (() => {
      try {
        return localStorage.getItem("secret-santa-auth-storage");
      } catch (e) {
        return null;
      }
    })();

    let persistedHasToken = false;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        // try common shapes
        persistedHasToken =
          !!(parsed?.state?.token || parsed?.token || parsed?.value?.token);
      } catch (e) {
        persistedHasToken = false;
      }
    }

    if (persistedHasToken) {
      // give store 350ms to hydrate (small; adjust if you need longer)
      const t = setTimeout(() => setReady(true), 350);
      return () => clearTimeout(t);
    }

    // No persisted token found -> we can mark ready right away
    setReady(true);
  }, [token]);

  // While waiting for hydration / grace period, show a small loader
  if (!ready) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontSize: 16,
      }}>
        Loading...
      </div>
    );
  }

  // Now ready: if no token -> redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If role check is required but role is not yet populated, we should wait a bit
  // (this is defensive — usually role is set along with token). We'll show a small loader
  if (allowedRole && !role) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontSize: 16,
      }}>
        Loading...
      </div>
    );
  }

  // If allowedRole specified and role mismatches -> redirect
  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  // All good: render nested routes
  return <Outlet />;
}
