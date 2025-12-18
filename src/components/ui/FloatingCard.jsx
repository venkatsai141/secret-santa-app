export default function FloatingCard({ children, className }) {
  return (
    <div className={`floating-card glass ${className || ""}`}>
      {children}
    </div>
  );
}
