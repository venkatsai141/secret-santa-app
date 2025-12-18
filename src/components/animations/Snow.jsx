import React from "react";

/**
 * Cinematic snow - reduced count, slow, soft.
 * Renders simple snowflakes (emoji) positioned randomly.
 */

export default function Snow() {
  const flakes = new Array(18).fill(0); // reduced count for subtlety

  return (
    <div className="snow" aria-hidden>
      {flakes.map((_, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: `${Math.random() * 100}vw`,
            animationDuration: `${12 + Math.random() * 12}s`,
            fontSize: `${10 + Math.random() * 10}px`,
            opacity: 0.35 + Math.random() * 0.45,
            pointerEvents: "none",   // ✅ THIS IS THE FIX

          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}
