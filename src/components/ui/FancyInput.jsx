import { motion } from "framer-motion";

export default function FancyInput({ label, value, onChange, type = "text", id }) {
  return (
    <div className="fancy-input">
      <input id={id} type={type} value={value} onChange={onChange} autoComplete="off" />
      <label htmlFor={id}>{label}</label>
      <motion.span className="focus-ring" layoutId="focusRing" />
    </div>
  );
}
