// src/pages/group/JoinGroup.jsx
import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import * as groupService from "../../services/group.service";
import * as userService from "../../services/user.service";
import { useGroupStore } from "../../store/group.store";
import { useAuthStore } from "../../store/auth.store";
import Snow from "../../components/animations/Snow";

export default function JoinGroup() {
  const setGroups = useGroupStore((s) => s.setGroups);
  const setActiveGroup = useGroupStore((s) => s.setActiveGroup);
  const navigate = useNavigate();

  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleJoinGroup = async (e) => {
    e.preventDefault();

    const code = joinCode.trim();
    if (!code) {
      toast.error("Join code is required");
      return;
    }

    try {
      setLoading(true);

      // Debug (optional)
      try {
        const tokenNow = useAuthStore.getState().token;
        console.debug(
          "[JoinGroup] token before joinGroup:",
          !!tokenNow,
          tokenNow ? tokenNow.slice(0, 8) + "..." : null
        );
      } catch (dbgErr) {
        console.warn("[JoinGroup] could not read token for debug:", dbgErr);
      }

      // IMPORTANT: pass plain string (not an object)
      const data = await groupService.joinGroup(code);

      toast.success(data.message || "✨ Joined group successfully!");

      // Refresh groups from backend (ensures frontend matches server state)
      try {
        const groups = await userService.getMyGroups();
        if (Array.isArray(groups)) {
          setGroups(groups);

          // auto-select the group that matches the join code (if backend returns joinCode)
          const matched = groups.find(
            (g) => (g.joinCode || "").toUpperCase() === code.toUpperCase()
          );
          if (matched) setActiveGroup(matched._id || matched.id);
        }
      } catch (err) {
        console.warn("Failed to refresh groups after join:", err);
      }

      // Navigate to dashboard so user sees joined group
      // ⬅️ THIS WAS `/dashboard` before — change to `/user`
      navigate("/user");
    } catch (err) {
      const msg = err?.message || "❌ Failed to join group";
      toast.error(msg);
      console.error("joinGroup error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center" style={{ minHeight: "100vh", position: "relative" }}>
      <Snow />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass"
        style={{
          padding: "70px",
          width: "520px",
          zIndex: 3,
          textAlign: "center",
        }}
      >
        <h1 className="h1" style={{ fontSize: 40 }}>
          🔑 Join Group
        </h1>

        <p style={{ marginTop: 10, marginBottom: 32, fontSize: 18 }}>
          Enter the join code shared by your friend
        </p>

        <form onSubmit={handleJoinGroup} className="col">
          <input
            className="santa-input"
            placeholder="Enter Join Code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            style={{ textTransform: "uppercase", letterSpacing: 3 }}
          />

          <motion.button
            className="santa-btn"
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.96 }}
          >
            {loading ? "Joining..." : "Join Group 🎁"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
