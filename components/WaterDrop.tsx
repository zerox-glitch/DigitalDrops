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

/**
 * Bespoke animated logo mark: a water droplet forms and fills from the top
 * meniscus, swells into a full luminous drop, pinches off and falls down into
 * a micro-ripple while a new droplet begins forming at the top.
 */
export function LogoDrop({
  size = 40,
  className = "",
  ring = false,
}: {
  size?: number;
  className?: string;
  ring?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const gradId = `ldg-${uid}`;
  const glossId = `lgl-${uid}`;
  const innerId = `lin-${uid}`;

  return (
    <span
      className={`dd-drop relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 72"
        width={size}
        height={size}
        role="img"
        aria-label="Digital Drops logo"
        style={{ overflow: "visible", position: "relative", zIndex: 2 }}
      >
        <defs>
          <linearGradient id={gradId} x1="22" y1="6" x2="42" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="40%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <radialGradient
            id={glossId}
            cx="0"
            cy="0"
            r="1"
            gradientTransform="translate(26 22) rotate(48) scale(14 19)"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={innerId} x1="22" y1="34" x2="42" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#A5F3FC" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle frosted glass silhouette so the mark stays iconic throughout the cycle */}
        <path
          d="M32 7c-1.3 0-2.4.8-3.1 2.1C26 14.8 15.5 30.1 15.5 37.3c0 9 7.4 16.2 16.5 16.2s16.5-7.2 16.5-16.2c0-7.2-10.5-22.5-13.4-28.2-.7-1.3-1.8-2.1-3.1-2.1Z"
          fill="rgba(56, 189, 248, 0.1)"
          stroke="rgba(125, 211, 252, 0.35)"
          strokeWidth="1.2"
        />

        {/* Next droplet bead beginning to form at the top while the previous one lands */}
        {!reduced && (
          <circle
            cx="32"
            cy="9"
            r="3.2"
            fill="#7DD3FC"
            className="dd-bead-anim"
          />
        )}

        {/* Main forming, filling, and falling water droplet */}
        <g className={reduced ? "" : "dd-drop-anim"}>
          <path
            d="M32 7c-1.3 0-2.4.8-3.1 2.1C26 14.8 15.5 30.1 15.5 37.3c0 9 7.4 16.2 16.5 16.2s16.5-7.2 16.5-16.2c0-7.2-10.5-22.5-13.4-28.2-.7-1.3-1.8-2.1-3.1-2.1Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M32 7c-1.3 0-2.4.8-3.1 2.1C26 14.8 15.5 30.1 15.5 37.3c0 9 7.4 16.2 16.5 16.2s16.5-7.2 16.5-16.2c0-7.2-10.5-22.5-13.4-28.2-.7-1.3-1.8-2.1-3.1-2.1Z"
            fill={`url(#${glossId})`}
          />
          <ellipse cx="32" cy="42.5" rx="10.2" ry="5.2" fill={`url(#${innerId})`} opacity="0.88" />
          <path
            d="M23.5 41.7c2.7-2.2 14.3-2.2 17 0"
            stroke="#ffffff"
            strokeOpacity="0.52"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="24.8"
            cy="24"
            rx="3.6"
            ry="5.8"
            transform="rotate(-22 24.8 24)"
            fill="#ffffff"
            fillOpacity="0.62"
          />
          <ellipse
            cx="23.9"
            cy="21.1"
            rx="1.4"
            ry="2.2"
            transform="rotate(-22 23.9 21.1)"
            fill="#ffffff"
            fillOpacity="0.95"
          />
        </g>

        {/* Crisp bottom impact ripple when the droplet lands */}
        {!reduced && (
          <ellipse
            cx="32"
            cy="65"
            rx="13"
            ry="3.6"
            fill="none"
            stroke="#67E8F9"
            strokeWidth="1.6"
            className="dd-ripple-anim"
          />
        )}
      </svg>

      {ring && !reduced && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute rounded-full"
          style={{
            width: size,
            height: size,
            border: "1.5px solid rgba(103,232,249,0.55)",
            zIndex: 0,
          }}
          animate={{ scale: [0.85, 1.65], opacity: [0.55, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </span>
  );
}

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
          <radialGradient
            id={glossId}
            cx="0"
            cy="0"
            r="1"
            gradientTransform="translate(26 22) rotate(48) scale(15 20)"
          >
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
          animate={reduced ? {} : idle ? { y: [-2, 2, -2] } : {}}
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
          <ellipse
            cx="23.5"
            cy="23.5"
            rx="4.6"
            ry="7"
            transform="rotate(-24 23.5 23.5)"
            fill="#ffffff"
            fillOpacity="0.55"
          />
          <ellipse
            cx="22.4"
            cy="20.2"
            rx="1.7"
            ry="2.6"
            transform="rotate(-24 22.4 20.2)"
            fill="#ffffff"
            fillOpacity="0.95"
          />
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
export function MicroDrop({
  size = 10,
  className = "",
  color = "#38BDF8",
}: {
  size?: number;
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden className={className}>
      <path
        d="M8 1c-.5 0-.9.3-1.2.8C5.9 3.6 3 7.4 3 9.6A5 5 0 0 0 8 14a5 5 0 0 0 5-4.4c0-2.2-2.9-6-3.8-7.8C8.9 1.3 8.5 1 8 1Z"
        fill={color}
      />
    </svg>
  );
}
