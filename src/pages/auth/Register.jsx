import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { registerUser } from "../../services/auth.service";
import Snow from "../../components/animations/Snow";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await registerUser({ name, email, password });
      toast.success("🎉 Account created successfully!");
      navigate("/login");
    } catch {
      toast.error("❌ Registration failed");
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
      {/* ❄️ Snow Effect */}
      <Snow />

      {/* ✅ PERFECTLY CENTERED REGISTER CARD */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass"
        style={{
          padding: "70px",
          width: "540px",
          zIndex: 3,
        }}
      >
        <h1 className="h1" style={{ textAlign: "center", fontSize: 42 }}>
          🎁 Join Secret Santa
        </h1>

        <p
          style={{
            textAlign: "center",
            opacity: 0.9,
            marginBottom: 36,
            fontSize: 18,
            color: "white",
          }}
        >
          Create your magical account
        </p>

        <form onSubmit={handleRegister} className="col">
          <input
            className="santa-input"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="santa-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="santa-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <motion.button
            className="santa-btn"
            type="submit"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.96 }}
            style={{ marginTop: 12 }}
          >
            Create Santa Account 🎅
          </motion.button>
        </form>

        <p style={{ marginTop: 26, textAlign: "center", fontSize: 16 }}>
          Already have an account? <a href="/login">Login here</a>
        </p>
      </motion.div>
    </div>
  );
}
