// src/pages/dashboard/UserDashboard.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { useAuthStore } from "../../store/auth.store";
import { useGroupStore } from "../../store/group.store";
import * as userService from "../../services/user.service";

import Snow from "../../components/animations/Snow";

/* Animations */
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1 },
};

export default function UserDashboard() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const {
    groups,
    activeGroupId,
    setGroups,
    setActiveGroup,
    clearGroup,
  } = useGroupStore();

  const activeGroup = groups.find((g) => (g._id || g.id) === activeGroupId);
  const hasGroup = Array.isArray(groups) && groups.length > 0;

  const [loadingGroups, setLoadingGroups] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoadingGroups(true);
      setFetchError(null);
      try {
        console.debug("[UserDashboard] fetching user groups...");
        const data = await userService.getMyGroups();
        console.debug("[UserDashboard] fetched groups:", data);

        if (!mounted) return;

        if (Array.isArray(data) && data.length > 0) {
          setGroups(data);
          // keep previously selected active if possible
          const keep = (activeGroupId && data.find((g) => (g._id || g.id) === activeGroupId)) ? activeGroupId : (data[0]._id || data[0].id);
          setActiveGroup(keep);
        } else {
          // no groups returned
          setGroups([]);
          setActiveGroup(null);
        }
      } catch (err) {
        console.error("[UserDashboard] error fetching groups:", err);
        setFetchError(err.message || "Failed to fetch groups");
        toast.error(err.message || "Failed to fetch groups");
      } finally {
        if (mounted) setLoadingGroups(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [setGroups, setActiveGroup]);

  const handleLogout = () => {
    logout();
    clearGroup();
    navigate("/login");
  };

  return (
    <div className="center" style={{ minHeight: "100vh", position: "relative" }}>
      <Snow />

      <motion.div
        className="glass"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        style={{
          width: "100%",
          maxWidth: "1300px",
          padding: "64px",
          zIndex: 3,
        }}
      >
        {/* HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30, flexWrap: "wrap", gap: 20 }}>
          <div>
            <h1 className="h1" style={{ fontSize: 46 }}>🎁 Secret Santa Dashboard</h1>
            <p style={{ opacity: 0.85 }}>Multi-Group Control Center ✨</p>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <motion.button onClick={() => navigate("/create-group")} className="santa-btn" whileHover={{ scale: 1.05 }}>🎄 Create</motion.button>
            <motion.button onClick={() => navigate("/join-group")} className="santa-btn" whileHover={{ scale: 1.05 }}>🔑 Join</motion.button>
            <motion.button onClick={handleLogout} className="santa-btn" whileHover={{ scale: 1.05 }}>🚪 Logout</motion.button>
          </div>
        </div>

        {/* GROUP SELECT / STATUS */}
        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.25), rgba(255,255,255,0.1))", padding: "22px 26px", borderRadius: 18, marginBottom: 40, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <p style={{ fontSize: 13, opacity: 0.8 }}>Active Group</p>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 22 }}>🎄</span>

              {loadingGroups ? (
                <select className="santa-input" disabled>
                  <option>Loading groups...</option>
                </select>
              ) : fetchError ? (
                <div>
                  <div style={{ color: "var(--error)", marginBottom: 6 }}>Error fetching groups</div>
                  <button className="santa-btn" onClick={() => window.location.reload()}>Retry</button>
                </div>
              ) : hasGroup ? (
                <select className="santa-input" value={activeGroupId} onChange={(e) => setActiveGroup(e.target.value)}>
                  {groups.map((g) => (
                    <option key={g._id || g.id} value={g._id || g.id}>
                      {g.name} — {g.joinCode}
                    </option>
                  ))}
                </select>
              ) : (
                <div>
                  <div style={{ opacity: 0.9 }}>No groups yet</div>
                </div>
              )}
            </div>
          </div>

          {activeGroup && (
            <div style={{ display: "flex", gap: 26 }}>
              <Stat title="🎄 Group" value={activeGroup.name} />
              <Stat title="🔑 Code" value={activeGroup.joinCode} />
              <Stat title="⭐ Role" value="Participant" />
            </div>
          )}
        </motion.div>

        {/* ACTION GRID */}
        <motion.div variants={containerVariants} initial="hidden" animate="show" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 34 }}>
          {!hasGroup && (
            <>
              <ActionCard title="Create Group" icon="🎄" onClick={() => navigate("/create-group")} />
              <ActionCard title="Join Group" icon="🔑" onClick={() => navigate("/join-group")} />
            </>
          )}

          {activeGroup && (
            <>
              <ActionCard title="Submit Address" icon="📦" onClick={() => navigate("/submit-address")} />
              <ActionCard title="Set Wish" icon="🎁" onClick={() => navigate("/set-wish")} />
              <ActionCard title="My Assignment" icon="🎅" onClick={() => navigate("/my-assignment")} />
              <ActionCard title="Mark Gift Sent" icon="✅" onClick={() => navigate("/acknowledge-gift")} />
            </>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

/* STAT */
function Stat({ title, value }) {
  return (
    <div>
      <p style={{ fontSize: 13, opacity: 0.8 }}>{title}</p>
      <p style={{ fontSize: 18, fontWeight: 700, letterSpacing: 1 }}>{value}</p>
    </div>
  );
}

/* ACTION CARD */
function ActionCard({ title, icon, onClick }) {
  return (
    <motion.div variants={cardVariants} whileHover={{ scale: 1.1, boxShadow: "0 0 32px rgba(255, 215, 0, 0.6)" }} whileTap={{ scale: 0.95 }} onClick={onClick} style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.22), rgba(255,255,255,0.08))", borderRadius: 26, padding: "44px 20px", cursor: "pointer", textAlign: "center", boxShadow: "0 25px 55px rgba(0,0,0,0.35)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.25)" }}>
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2 }} style={{ fontSize: 46, marginBottom: 16 }}>{icon}</motion.div>
      <h3 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h3>
    </motion.div>
  );
}
