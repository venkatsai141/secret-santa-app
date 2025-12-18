// src/pages/group/CreateGroup.jsx
import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import * as groupService from "../../services/group.service";
import * as userService from "../../services/user.service";
import { useGroupStore } from "../../store/group.store";
import { useAuthStore } from "../../store/auth.store";
import Snow from "../../components/animations/Snow";

export default function CreateGroup() {
  const addGroup = useGroupStore((s) => s.addGroup);
  const setGroups = useGroupStore((s) => s.setGroups);
  const setActiveGroup = useGroupStore((s) => s.setActiveGroup);
  const navigate = useNavigate();

  const [groupName, setGroupName] = useState("");
  const [createdGroup, setCreatedGroup] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    const nameTrimmed = groupName.trim();
    if (!nameTrimmed) {
      toast.error("Group name is required");
      return;
    }

    try {
      setLoading(true);

      // Debug (optional)
      try {
        const tokenNow = useAuthStore.getState().token;
        console.debug(
          "[CreateGroup] token before createGroup:",
          !!tokenNow,
          tokenNow ? tokenNow.slice(0, 8) + "..." : null
        );
      } catch (dbgErr) {
        console.warn("[CreateGroup] could not read token for debug:", dbgErr);
      }

      // create group on backend
      const data = await groupService.createGroup(nameTrimmed);

      // After creation, refresh groups from backend to ensure frontend matches server state
      try {
        const groups = await userService.getMyGroups();
        if (Array.isArray(groups)) {
          setGroups(groups);

          // try to set active to the group we just created (match by joinCode or name or id)
          const matched = groups.find(
            (g) =>
              g._id === data.groupId ||
              g.id === data.groupId ||
              (g.joinCode && data.joinCode && g.joinCode === data.joinCode) ||
              (g.name && g.name === nameTrimmed)
          );
          if (matched) setActiveGroup(matched._id || matched.id);
        }
      } catch (refreshErr) {
        console.warn("Could not refresh groups from backend after create:", refreshErr);
        const groupObj = {
          _id: data.groupId,
          name: nameTrimmed,
          joinCode: data.joinCode,
        };
        addGroup(groupObj);
      }

      setCreatedGroup(data);
      toast.success("🎄 Group created successfully!");

      // ⬅️ THIS WAS `/dashboard` before — change to `/user`
      navigate("/user");
    } catch (err) {
      const msg =
        err?.message ||
        (err?.response && err.response.data && err.response.data.message) ||
        "❌ Failed to create group";
      toast.error(msg);
      console.error("create group error:", err);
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
          width: "560px",
          zIndex: 3,
          textAlign: "center",
        }}
      >
        <h1 className="h1" style={{ fontSize: 40 }}>
          🎄 Create Your Secret Santa Group
        </h1>

        <p style={{ marginTop: 10, marginBottom: 32, fontSize: 18 }}>
          Start your magical gift exchange
        </p>

        {!createdGroup && (
          <form onSubmit={handleCreateGroup} className="col">
            <input
              className="santa-input"
              placeholder="Enter Group Name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />

            <motion.button
              className="santa-btn"
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.96 }}
            >
              {loading ? "Creating..." : "Create Group 🎁"}
            </motion.button>
          </form>
        )}

        {createdGroup && (
          <div style={{ marginTop: 30 }}>
            <h2 style={{ color: "var(--gold)" }}>✨ {groupName}</h2>
            <p style={{ marginTop: 10 }}>Share this join code:</p>

            <div
              style={{
                background: "rgba(255,255,255,0.2)",
                padding: "16px 24px",
                borderRadius: 12,
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: 4,
                marginTop: 16,
              }}
            >
              {createdGroup.joinCode}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
