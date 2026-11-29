"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { DropShape } from "./WaterDrop";

export function Logo({
  tone = "light",
  size = 38,
  href = "/",
  withText = true,
}: {
  tone?: "light" | "dark";
  size?: number;
  href?: string;
  withText?: boolean;
}) {
  const reduced = useReducedMotion();
  const [splashing, setSplashing] = useState(false);

  return (
    <Link
      href={href}
      aria-label="Digital Drops home"
      className="group inline-flex items-center gap-2.5"
      onMouseEnter={() => {
        if (!reduced) setSplashing(true);
      }}
      onMouseLeave={() => setSplashing(false)}
    >
      <span className="relative inline-flex items-center justify-center">
        <DropShape size={size} idle interactive ring={splashing} />
        {splashing && !reduced && (
          <>
            {[
              { x: -18, y: -22, d: 0 },
              { x: 16, y: -26, d: 0.08 },
            ].map((drop) => (
              <motion.span
                key={drop.x}
                aria-hidden
                className="absolute left-1/2 top-1/2 rounded-full bg-sky"
                style={{ width: 6, height: 6 }}
                initial={{ x: -3, y: -3, opacity: 0.9, scale: 1 }}
                animate={{ x: drop.x, y: drop.y, opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.75, delay: drop.d, ease: "easeOut" }}
              />
            ))}
          </>
        )}
      </span>
      {withText && (
        <span
          className={`font-display text-[1.28rem] font-extrabold tracking-tight ${
            tone === "light" ? "text-white" : "text-navy"
          }`}
        >
          Digital{" "}
          <span className="text-gradient">Drops</span>
        </span>
      )}
    </Link>
  );
}

/** Big hero droplet with orbiting product cards and droplets. */
export function HeroDrop() {
  const reduced = useReducedMotion();
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[520px] items-center justify-center">
      <motion.div
        aria-hidden
        className="absolute inset-[8%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(56,189,248,0.35), rgba(29,78,216,0.12) 45%, transparent 70%)",
          filter: "blur(6px)",
        }}
        animate={reduced ? {} : { scale: [1, 1.06, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute rounded-full border border-sky/30"
          style={{ width: `${52 + i * 16}%`, aspectRatio: "1" }}
          animate={reduced ? {} : { scale: [0.94, 1.04, 0.94], opacity: [0.5, 0.15, 0.5] }}
          transition={{ duration: 9 + i * 2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <motion.div
        animate={reduced ? {} : { y: [-10, 10, -10], rotate: [-2, 2, -2] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10"
      >
        <DropShape size={230} idle />
      </motion.div>
    </div>
  );
}
