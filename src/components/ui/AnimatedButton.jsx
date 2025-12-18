import { motion } from "framer-motion";

export default function AnimatedButton({ children, onClick, type = "button", className = "", disabled }) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`animated-btn ${className}`}
      whileHover={{ scale: 1.03, y: -3 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
    >
      <span className="btn-glow" />
      {children}
    </motion.button>
  );
}
