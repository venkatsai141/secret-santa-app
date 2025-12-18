import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import * as userService from "../../services/user.service";
import { useGroupStore } from "../../store/group.store";
import Snow from "../../components/animations/Snow";

export default function MyAssignment() {
  const { groupId } = useGroupStore();

  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!groupId) {
      toast.error("No group found");
      setLoading(false);
      return;
    }

    const fetchAssignment = async () => {
      try {
        const data = await userService.getMyAssignment(groupId);
        setAssignment(data);
      } catch (err) {
        toast.error(err.message || "You are not assigned as Santa");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignment();
  }, [groupId]);

  return (
    <div
      className="center"
      style={{
        minHeight: "100vh",
        width: "100%",
        position: "relative",
      }}
    >
      <Snow />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass"
        style={{
          padding: "70px",
          width: "640px",
          zIndex: 3,
          textAlign: "center",
        }}
      >
        <h1 className="h1" style={{ fontSize: 40 }}>
          🎅 My Santa Assignment
        </h1>

        <p style={{ marginTop: 10, marginBottom: 32, fontSize: 18 }}>
          This recipient is secret. Only you can see this.
        </p>

        {loading && <p>Loading assignment...</p>}

        {!loading && assignment && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div
              style={{
                background: "rgba(255,255,255,0.2)",
                padding: "24px",
                borderRadius: 16,
                marginBottom: 20,
              }}
            >
              <h3 style={{ color: "var(--gold)", marginBottom: 10 }}>
                🎁 Recipient’s Wish
              </h3>
              <p style={{ fontSize: 18 }}>{assignment.wish}</p>
            </div>

            <div
              style={{
                background: "rgba(255,255,255,0.2)",
                padding: "24px",
                borderRadius: 16,
              }}
            >
              <h3 style={{ color: "var(--gold)", marginBottom: 10 }}>
                🏠 Delivery Address
              </h3>
              <p style={{ fontSize: 18 }}>{assignment.address}</p>
            </div>

            <p style={{ marginTop: 24, fontSize: 14, opacity: 0.85 }}>
              ⚠️ Recipient name is hidden to maintain secrecy.
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
