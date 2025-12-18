import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import * as userService from "../../services/user.service";
import { useGroupStore } from "../../store/group.store";
import Snow from "../../components/animations/Snow";

export default function SubmitAddress() {
  const { groupId } = useGroupStore(); // ✅ we get the current group
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!address.trim()) {
      toast.error("Address is required");
      return;
    }

    if (!groupId) {
      toast.error("No group selected. Create or join a group first.");
      return;
    }

    try {
      setLoading(true);

      const res = await userService.submitAddress(groupId, {
        address: address.trim(),
      });

      toast.success("🎁 Address submitted successfully!");
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message || "❌ Failed to submit address");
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
        className="glass"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          padding: "70px",
          width: "600px",
          zIndex: 3,
          textAlign: "center",
        }}
      >
        <h1 className="h1" style={{ fontSize: 40 }}>
          🏠 Submit Your Delivery Address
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
          Your Secret Santa gift will be delivered here 🎁
        </p>

        {!submitted && (
          <form onSubmit={handleSubmit} className="col">
            <textarea
              className="santa-input"
              placeholder="Enter your full address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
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
              {loading ? "Submitting..." : "Submit Address 🎄"}
            </motion.button>
          </form>
        )}

        {/* Success message */}
        {submitted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            style={{ marginTop: 20 }}
          >
            <h2 style={{ color: "var(--gold)", marginBottom: 12 }}>
              🎉 Address Submitted!
            </h2>
            <p style={{ fontSize: 16, opacity: 0.9 }}>
              You can now wait for the Santa Shuffle ✨
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
