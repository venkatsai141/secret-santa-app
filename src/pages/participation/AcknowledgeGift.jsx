import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import * as userService from "../../services/user.service";
import { useGroupStore } from "../../store/group.store";
import Snow from "../../components/animations/Snow";

export default function AcknowledgeGift() {
  const { groupId } = useGroupStore();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleAcknowledge = async () => {
    if (!groupId) {
      toast.error("No group found");
      return;
    }

    try {
      setLoading(true);
      const res = await userService.acknowledgeGift(groupId);
      toast.success(res.message || "🎉 Gift marked as sent!");
      setDone(true);
    } catch (err) {
      toast.error(err.message || "❌ Failed to mark gift as sent");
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
          width: "600px",
          zIndex: 3,
          textAlign: "center",
        }}
      >
        <h1 className="h1" style={{ fontSize: 40 }}>
          ✅ Gift Sent Confirmation
        </h1>

        <p style={{ marginTop: 10, marginBottom: 32, fontSize: 18 }}>
          Let the system know you’ve sent your gift 🎁
        </p>

        {!done ? (
          <motion.button
            className="santa-btn"
            onClick={handleAcknowledge}
            disabled={loading}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.96 }}
          >
            {loading ? "Submitting..." : "Mark Gift as Sent 🎄"}
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 style={{ color: "var(--gold)", marginBottom: 12 }}>
              🎉 Thank You, Santa!
            </h2>
            <p>Your gift has been successfully marked as sent.</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
