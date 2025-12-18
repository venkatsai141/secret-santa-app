import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import * as userService from "../../services/user.service";
import { useGroupStore } from "../../store/group.store";
import Snow from "../../components/animations/Snow";

export default function SetWish() {
  const { groupId } = useGroupStore();

  const [wish, setWish] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitWish = async (e) => {
    e.preventDefault();

    if (!wish.trim()) {
      toast.error("Wish is required");
      return;
    }

    if (!groupId) {
      toast.error("No group found. Join or create a group first.");
      return;
    }

    try {
      setLoading(true);

      const res = await userService.setWish(groupId, {
        wish: wish.trim(),
      });

      toast.success(res.message || "🎁 Wish submitted successfully!");
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message || "❌ Failed to submit wish");
    } finally {
      setLoading(false);
    }
  };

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
          width: "600px",
          zIndex: 3,
          textAlign: "center",
        }}
      >
        <h1 className="h1" style={{ fontSize: 40 }}>
          🎁 Set Your Wish
        </h1>

        <p
          style={{
            marginTop: 10,
            marginBottom: 32,
            fontSize: 18,
            opacity: 0.9,
            color: "white",
          }}
        >
          Let your Secret Santa know what you’d love ✨
        </p>

        {!submitted && (
          <form onSubmit={handleSubmitWish} className="col">
            <textarea
              className="santa-input"
              placeholder="Enter your wish 😊"
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              required
              rows={4}
              style={{ resize: "none" }}
            />

            <motion.button
              className="santa-btn"
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.96 }}
              style={{ marginTop: 12 }}
            >
              {loading ? "Submitting..." : "Submit Wish 🎄"}
            </motion.button>
          </form>
        )}

        {/* ✅ SUCCESS UI */}
        {submitted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            style={{ marginTop: 24 }}
          >
            <h2 style={{ color: "var(--gold)", marginBottom: 12 }}>
              🎉 Wish Submitted!
            </h2>
            <p style={{ fontSize: 16, opacity: 0.9 }}>
              Your Secret Santa has been notified ✨
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
