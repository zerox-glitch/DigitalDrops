"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

export function SuccessConfetti() {
  const reduced = useReducedMotion();
  const drops = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        delay: (i % 7) * 0.22,
        size: 5 + ((i * 13) % 9),
        duration: 5 + ((i * 7) % 5),
        color: ["#38BDF8", "#22D3EE", "#2563EB", "#E0F2FE"][i % 4],
        rotate: (i * 41) % 360,
      })),
    []
  );

  if (reduced) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {drops.map((drop) => (
        <motion.span
          key={drop.id}
          className="absolute top-0"
          style={{ left: drop.left }}
          initial={{ y: -40, opacity: 0, rotate: drop.rotate }}
          animate={{ y: "105vh", opacity: [0, 0.9, 0.9, 0] }}
          transition={{ duration: drop.duration, delay: drop.delay, repeat: Infinity, ease: "linear" }}
        >
          <svg width={drop.size} height={drop.size * 1.3} viewBox="0 0 16 20">
            <path
              d="M8 0c-.5 0-.9.3-1.2.8C5.9 3.4 1 9.6 1 13a7 7 0 0 0 14 0c0-3.4-4.9-9.6-5.8-12.2C8.9.3 8.5 0 8 0Z"
              fill={drop.color}
              fillOpacity="0.75"
            />
          </svg>
        </motion.span>
      ))}
    </div>
  );
}
