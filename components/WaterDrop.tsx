"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";

export type DropProps = {
  size?: number;
  /** unique gradient id prefix */
  tone?: "vivid" | "mono";
  className?: string;
  /** gentle bob loop */
  idle?: boolean;
  /** splash on hover */
  interactive?: boolean;
  /** ripple rings expanding outward */
  ring?: boolean;
};

export function DropShape({
  size = 44,
  tone = "vivid",
  className = "",
  idle = false,
  interactive = false,
  ring = false,
}: DropProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const gradId = `dg-${uid}`;
  const glossId = `gl-${uid}`;
  const innerId = `in-${uid}`;

  const fill = tone === "mono" ? "url(#mono)" : `url(#${gradId})`;

  return (
    <span
      className={`dd-drop relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        role="img"
        aria-label="Digital Drops logo"
        style={{ overflow: "visible", position: "relative", zIndex: 2 }}
      >
        <defs>
          <linearGradient id={gradId} x1="24" y1="4" x2="40" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="42%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="mono" x1="24" y1="4" x2="40" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#06182E" />
          </linearGradient>
          <radialGradient id={glossId} cx="0" cy="0" r="1" gradientTransform="translate(26 22) rotate(48) scale(15 20)">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={innerId} x1="20" y1="34" x2="44" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <motion.g
          style={{ transformOrigin: "32px 32px", transformBox: "fill-box" }}
          animate={
            reduced
              ? {}
              : idle
                ? { y: [-2, 2, -2] }
                : {}
          }
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          whileHover={interactive && !reduced ? { scale: 1.08 } : undefined}
        >
          <path
            d="M32 3.5c-1.6 0-2.9 1-3.8 2.6C24.6 13 12 31.6 12 40.4 12 51.2 20.9 60 32 60s20-8.8 20-19.6c0-8.8-12.6-27.4-16.2-34.3-.9-1.6-2.2-2.6-3.8-2.6Z"
            fill={fill}
          />
          <path
            d="M32 3.5c-1.6 0-2.9 1-3.8 2.6C24.6 13 12 31.6 12 40.4 12 51.2 20.9 60 32 60s20-8.8 20-19.6c0-8.8-12.6-27.4-16.2-34.3-.9-1.6-2.2-2.6-3.8-2.6Z"
            fill={`url(#${glossId})`}
          />
          <ellipse cx="32" cy="46.5" rx="12.5" ry="6.4" fill={`url(#${innerId})`} opacity="0.8" />
          <path
            d="M22 45.5c3.2-2.6 16.8-2.6 20 0"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="23.5" cy="23.5" rx="4.6" ry="7" transform="rotate(-24 23.5 23.5)" fill="#ffffff" fillOpacity="0.55" />
          <ellipse cx="22.4" cy="20.2" rx="1.7" ry="2.6" transform="rotate(-24 22.4 20.2)" fill="#ffffff" fillOpacity="0.95" />
        </motion.g>

        {/* slow shimmer sweep */}
        {!reduced && (
          <motion.rect
            x="-10"
            y="-10"
            width="14"
            height="84"
            fill="#ffffff"
            opacity="0.3"
            initial={{ rotate: 18 }}
            animate={{ x: [-16, 76] }}
            transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.2, ease: "easeInOut" }}
            style={{ mixBlendMode: "screen" }}
          />
        )}
      </svg>

      {ring && (
        <>
          {[0, 0.9].map((delay) => (
            <motion.span
              key={delay}
              aria-hidden
              className="pointer-events-none absolute rounded-full"
              style={{
                width: size,
                height: size,
                border: "1.5px solid rgba(56,189,248,0.65)",
                zIndex: 0,
              }}
              animate={{ scale: [0.8, 1.9], opacity: [0.6, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, delay, ease: "easeOut" }}
            />
          ))}
        </>
      )}
    </span>
  );
}

/** Tiny droplet used as bullets, dividers and the scroll cue. */
export function MicroDrop({ size = 10, className = "", color = "#38BDF8" }: { size?: number; className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden className={className}>
      <path
        d="M8 1c-.5 0-.9.3-1.2.8C5.9 3.6 3 7.4 3 9.6A5 5 0 0 0 8 14a5 5 0 0 0 5-4.4c0-2.2-2.9-6-3.8-7.8C8.9 1.3 8.5 1 8 1Z"
        fill={color}
      />
    </svg>
  );
}
