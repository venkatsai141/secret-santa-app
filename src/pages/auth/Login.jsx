import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { loginUser } from "../../services/auth.service";
import { useAuthStore } from "../../store/auth.store";
import Snow from "../../components/animations/Snow";

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const data = await loginUser({ email, password });
      login(data.token, data.role);
      toast.success("🎅 Welcome to the Workshop!");
      navigate(data.role === "ADMIN" ? "/admin" : "/user");
    } catch {
      toast.error("❌ Invalid credentials");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        position: "relative",
      }}
      className="center"
    >
      {/* ❄️ Snow stays */}
      <Snow />

      {/* ✅ PERFECTLY CENTERED LOGIN CARD */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass"
        style={{
          padding: "70px",
          width: "520px",
          zIndex: 3,
        }}
      >
        <h1 className="h1" style={{ textAlign: "center", fontSize: 42 }}>
          🎄 Secret Santa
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
          Enter the magic workshop
        </p>

        <form onSubmit={handleLogin} className="col">
          <input
            className="santa-input"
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
            Enter the Workshop 🎁
          </motion.button>
        </form>

        <p style={{ marginTop: 26, textAlign: "center", fontSize: 16 }}>
          New here? <a href="/register">Create your Santa account</a>
        </p>
      </motion.div>
    </div>
  );
}
