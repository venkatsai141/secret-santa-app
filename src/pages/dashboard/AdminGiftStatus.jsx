// src/pages/dashboard/AdminGiftStatus.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import { useGroupStore } from "../../store/group.store";
import * as adminService from "../../services/admin.service";
import Snow from "../../components/animations/Snow";

export default function AdminGiftStatus() {
  const navigate = useNavigate();

  const { groups, activeGroupId, setGroups, setActiveGroup } = useGroupStore();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    mappings: [],
    wishes: [],
    addresses: [],
    acknowledgements: [],
  });
  const [error, setError] = useState(null);
  const [busyIds, setBusyIds] = useState(new Set());

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!activeGroupId) {
        setLoading(false);
        setError("No active group selected");
        return;
      }
      setLoading(true);
      setError(null);

      try {
        const res = await adminService.getGroupStatus(activeGroupId);
        if (!mounted) return;
        // Normalize expected shape
        const mappings = res.mappings || res.map || [];
        const wishes = res.wishes || res.recipientWishes || [];
        const addresses = res.addresses || res.recipientAddresses || [];
        const acknowledgements = res.acknowledgements || res.acks || [];

        setData({ mappings, wishes, addresses, acknowledgements });
      } catch (err) {
        console.error("[AdminGiftStatus] getGroupStatus failed:", err);
        setError(err.message || "Failed to load group status");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [activeGroupId]);

  // Approve wish
  async function handleApproveWish(wishId) {
    if (busyIds.has(wishId)) return;
    setBusyIds(new Set([...busyIds, wishId]));
    try {
      await adminService.approveWish(wishId);
      toast.success("Wish approved");
      // refresh
      const res = await adminService.getGroupStatus(activeGroupId);
      setData({
        mappings: res.mappings || [],
        wishes: res.wishes || [],
        addresses: res.addresses || [],
        acknowledgements: res.acknowledgements || [],
      });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to approve wish");
    } finally {
      const s = new Set(busyIds);
      s.delete(wishId);
      setBusyIds(s);
    }
  }

  // Approve address
  async function handleApproveAddress(userId) {
    const key = `addr:${userId}`;
    if (busyIds.has(key)) return;
    setBusyIds(new Set([...busyIds, key]));
    try {
      await adminService.approveAddress(activeGroupId, userId);
      toast.success("Address approved (email trigger may follow)");
      const res = await adminService.getGroupStatus(activeGroupId);
      setData({
        mappings: res.mappings || [],
        wishes: res.wishes || [],
        addresses: res.addresses || [],
        acknowledgements: res.acknowledgements || [],
      });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to approve address");
    } finally {
      const s = new Set(busyIds);
      s.delete(key);
      setBusyIds(s);
    }
  }

  // Helper: find mapping for a recipient user id
  function findSantaForRecipient(recipientId) {
    return data.mappings.find((m) => (m.recipientId === recipientId || m.recipient === recipientId || m.recipientId?._id === recipientId || (m.recipient && (m.recipient._id || m.recipient.id) === recipientId)));
  }

  return (
    <div className="center" style={{ minHeight: "100vh", position: "relative" }}>
      <Snow />

      <motion.div className="glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={{ width: "100%", maxWidth: 1200, padding: 36, zIndex: 5 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
          <div>
            <h1 style={{ fontSize: 34 }}>📋 Gift Status</h1>
            <p style={{ opacity: 0.85 }}>Approve wishes, addresses, and monitor gift acknowledgements</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="santa-btn" onClick={() => navigate("/admin")}>← Back</button>
            <button className="santa-btn" onClick={async () => {
              setLoading(true);
              try {
                const res = await adminService.getMyGroupsAdmin();
                setGroups(Array.isArray(res) ? res : res.groups || res.data || []);
                if ((res[0] || res.groups?.[0] || res.data?.[0])) {
                  const first = (res[0] || res.groups?.[0] || res.data?.[0]);
                  setActiveGroup(first._id || first.id);
                }
                toast.success("Groups refreshed");
              } catch (e) {
                console.error(e);
                toast.error("Failed to refresh groups");
              } finally {
                setLoading(false);
              }
            }}>Refresh Groups</button>
          </div>
        </div>

        {!activeGroupId && (
          <div style={{ padding: 20 }}>
            <div style={{ marginBottom: 12 }}>No group selected. Choose a group from Admin Dashboard → Active Group.</div>
            <button className="santa-btn" onClick={() => navigate("/admin")}>Go to Admin Dashboard</button>
          </div>
        )}

        {activeGroupId && (
          <>
            {loading ? (
              <div>Loading group status...</div>
            ) : error ? (
              <div style={{ color: "var(--error)" }}>{error}</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 18 }}>
                {/* WISHES */}
                <div className="glass" style={{ padding: 18 }}>
                  <h3>Pending Wishes</h3>
                  {data.wishes && data.wishes.length > 0 ? (
                    <div style={{ display: "grid", gap: 10 }}>
                      {data.wishes.map((w) => (
                        <div key={w._id || w.id || w.wishId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 10, borderRadius: 10, background: "rgba(255,255,255,0.04)" }}>
                          <div>
                            <div style={{ fontWeight: 700 }}>{w.userEmail || w.user?.email || w.ownerEmail || w.userId}</div>
                            <div style={{ opacity: 0.85 }}>{w.status || w.state} • {w.createdAt ? new Date(w.createdAt).toLocaleString() : ""}</div>
                            <div style={{ marginTop: 6, fontStyle: "italic", color: "var(--muted)" }}>Encrypted — only Santa will see content after approval</div>
                          </div>

                          <div style={{ display: "flex", gap: 8 }}>
                            <button className="santa-btn" disabled={busyIds.has(w._id || w.id)} onClick={() => handleApproveWish(w._id || w.id)}>Approve Wish</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div>No pending wishes</div>
                  )}
                </div>

                {/* ADDRESSES */}
                <div className="glass" style={{ padding: 18 }}>
                  <h3>Pending Addresses</h3>
                  {data.addresses && data.addresses.length > 0 ? (
                    <div style={{ display: "grid", gap: 10 }}>
                      {data.addresses.map((a) => (
                        <div key={a._id || a.id || a.userId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 10, borderRadius: 10, background: "rgba(255,255,255,0.04)" }}>
                          <div>
                            <div style={{ fontWeight: 700 }}>{a.userEmail || a.user?.email || a.userId}</div>
                            <div style={{ opacity: 0.85 }}>{a.status || a.state} • {a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}</div>
                            <div style={{ marginTop: 6, fontStyle: "italic", color: "var(--muted)" }}>Encrypted — only Santa will see address after approval</div>
                          </div>

                          <div style={{ display: "flex", gap: 8 }}>
                            <button className="santa-btn" disabled={busyIds.has(`addr:${a.userId}`)} onClick={() => handleApproveAddress(a.userId || a.user?._id)}>Approve Address</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div>No pending addresses</div>
                  )}
                </div>

                {/* MAPPINGS & ACKS */}
                <div className="glass" style={{ padding: 18 }}>
                  <h3>Santa → Recipient mapping & gift status</h3>
                  {data.mappings && data.mappings.length > 0 ? (
                    <div style={{ display: "grid", gap: 8 }}>
                      {data.mappings.map((m) => {
                        const recipientId = m.recipientId || m.recipient || (m.recipient?._id) || m.recipientUserId;
                        const santaId = m.santaId || m.santa || (m.santa?._id) || m.santaUserId;
                        const recipientEmail = m.recipientEmail || m.recipient?.email || m.recipientUserEmail;
                        const santaEmail = m.santaEmail || m.santa?.email || m.santaUserEmail;
                        const ack = data.acknowledgements?.find(a => a.userId === recipientId || a.recipientId === recipientId);
                        return (
                          <div key={`${santaId}-${recipientId}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 10, borderRadius: 10, background: "rgba(255,255,255,0.02)" }}>
                            <div>
                              <div style={{ fontWeight: 700 }}>{santaEmail || santaId} → {recipientEmail || recipientId}</div>
                              <div style={{ opacity: 0.85 }}>Gift sent: {ack ? (ack.sentAt ? `Yes — ${new Date(ack.sentAt).toLocaleString()}` : "Acknowledged") : "No"}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div>No mappings found (shuffle not performed?)</div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
