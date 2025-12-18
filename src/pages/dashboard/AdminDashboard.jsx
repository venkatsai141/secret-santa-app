// src/pages/dashboard/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { useAuthStore } from "../../store/auth.store";
import { useGroupStore } from "../../store/group.store";

import * as adminService from "../../services/admin.service";

import Snow from "../../components/animations/Snow";

/* Animations */
const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const {
    groups,
    activeGroupId,
    setGroups,
    setActiveGroup,
    clearGroup,
  } = useGroupStore();

  const activeGroup = groups.find((g) => g._id === activeGroupId || g.id === activeGroupId);

  const [loading, setLoading] = useState(false);
  const [fetchingGroups, setFetchingGroups] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Fetch groups robustly. Accepts multiple response shapes.
  useEffect(() => {
    let mounted = true;

    async function loadGroups() {
      setFetchingGroups(true);
      setFetchError(null);
      try {
        const data = await adminService.getMyGroupsAdmin();

        // Helpful debug
        console.debug("[AdminDashboard] getMyGroupsAdmin raw response:", data);

        // Normalize result to an array of groups
        let groupsArr = [];
        if (Array.isArray(data)) groupsArr = data;
        else if (Array.isArray(data?.groups)) groupsArr = data.groups;
        else if (Array.isArray(data?.data)) groupsArr = data.data;
        else if (Array.isArray(data?.result)) groupsArr = data.result;
        else {
          // if API returned an object that looks like a single group, wrap it
          if (data && typeof data === "object" && (data._id || data.id)) groupsArr = [data];
        }

        if (!mounted) return;

        if (groupsArr.length > 0) {
          setGroups(groupsArr);
          const firstId = groupsArr[0]._id || groupsArr[0].id;
          setActiveGroup(firstId);
          console.log("[AdminDashboard] Groups loaded, active set:", firstId);
        } else {
          // empty
          setGroups([]);
          setActiveGroup(null);
          console.warn("[AdminDashboard] No admin groups returned");
        }
      } catch (err) {
        // show friendly error + console for debugging
        console.error("[AdminDashboard] Failed to fetch admin groups:", err?.response || err?.message || err);
        setFetchError(err?.response?.data?.message || err?.message || "Failed to fetch admin groups");
        toast.error("Failed to fetch admin groups");
      } finally {
        if (mounted) setFetchingGroups(false);
      }
    }

    loadGroups();
    return () => {
      mounted = false;
    };
  }, [setGroups, setActiveGroup]);

  /* LOGOUT */
  const handleLogout = () => {
    logout();
    clearGroup();
    navigate("/login");
  };

  /* SHUFFLE */
  const handleShuffle = async () => {
    if (!activeGroupId) {
      toast.error("Select a group first");
      return;
    }

    try {
      setLoading(true);
      const res = await adminService.shuffleGroup(activeGroupId);
      toast.success(res?.message || "Shuffle completed ✅");
      // After shuffle, refresh groups to pick up any state changes
      try {
        const refreshed = await adminService.getMyGroupsAdmin();
        console.debug("[AdminDashboard] groups after shuffle:", refreshed);
        // Try to update groups store using same normalization as above
        let groupsArr = [];
        if (Array.isArray(refreshed)) groupsArr = refreshed;
        else if (Array.isArray(refreshed?.groups)) groupsArr = refreshed.groups;
        else if (Array.isArray(refreshed?.data)) groupsArr = refreshed.data;

        if (groupsArr.length > 0) {
          setGroups(groupsArr);
          // keep same active group if still present
          const found = groupsArr.find((g) => (g._id || g.id) === activeGroupId);
          if (found) setActiveGroup(found._id || found.id);
        }
      } catch (refreshErr) {
        console.warn("[AdminDashboard] could not refresh groups after shuffle:", refreshErr);
      }
    } catch (err) {
      console.error("[AdminDashboard] Shuffle failed:", err?.response || err?.message || err);
      toast.error(err?.response?.data?.message || err?.message || "Shuffle failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center" style={{ minHeight: "100vh", position: "relative" }}>
      {/* Snow overlay */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1 }}>
        <Snow />
      </div>

      <motion.div
        className="glass"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        style={{
          width: "100%",
          maxWidth: "1200px",
          padding: "60px",
          zIndex: 10,
          position: "relative",
        }}
      >
        {/* HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 30 }}>
          <div>
            <h1 style={{ fontSize: 42 }}>👑 Admin Dashboard</h1>
            <p style={{ opacity: 0.85, marginTop: 6 }}>Shuffle and monitor gift status 🎄</p>
          </div>

          <button className="santa-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>

        {/* GROUP SELECT */}
        <div style={{ marginBottom: 40 }}>
          {fetchingGroups ? (
            <div style={{ padding: 20 }}>Loading groups...</div>
          ) : fetchError ? (
            <div style={{ padding: 20 }}>
              <div style={{ color: "var(--error)", marginBottom: 8 }}>Error: {fetchError}</div>
              <button
                className="santa-btn"
                onClick={() => {
                  // manual retry by re-running effect: we can force by toggling setGroups to trigger useEffect deps
                  // simplest: reload page or call window.location.reload() to re-run the fetch
                  window.location.reload();
                }}
              >
                Retry
              </button>
            </div>
          ) : groups.length > 0 ? (
            <>
              <p style={{ fontSize: 14, opacity: 0.8 }}>Active Group</p>
              <select
                value={activeGroupId ?? ""}
                onChange={(e) => setActiveGroup(e.target.value)}
                style={{ padding: "10px 14px", borderRadius: 12, minWidth: 260 }}
              >
                {groups.map((g) => {
                  const id = g._id || g.id;
                  return (
                    <option key={id} value={id}>
                      {g.name} — {g.joinCode}
                    </option>
                  );
                })}
              </select>
            </>
          ) : (
            <div style={{ padding: 20 }}>
              <div>No groups found for this admin account.</div>
            </div>
          )}
        </div>

        {/* ACTION CARDS */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}
        >
          {/* SHUFFLE GROUP */}
          <motion.div
            variants={cardVariants}
            className="glass"
            style={{
              padding: 40,
              textAlign: "center",
              cursor: activeGroupId ? "pointer" : "not-allowed",
              opacity: activeGroupId ? 1 : 0.5,
            }}
            onClick={() => {
              if (activeGroupId && !loading) handleShuffle();
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔀</div>
            <h3>{loading ? "Shuffling..." : "Shuffle Group"}</h3>
          </motion.div>

          {/* GIFT STATUS */}
          <motion.div
            variants={cardVariants}
            className="glass"
            style={{
              padding: 40,
              textAlign: "center",
              cursor: activeGroupId ? "pointer" : "not-allowed",
              opacity: activeGroupId ? 1 : 0.5,
            }}
            onClick={() => {
              if (!activeGroupId) return alert("Select a group");
              navigate("/admin-gift-status");
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
            <h3>View Gift Status</h3>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
