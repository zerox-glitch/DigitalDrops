"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Full-screen navy loader: the drop fills like water rising, a percentage
 * counter climbs, then the whole screen ripples away.
 */
export function LoadingScreen() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const seen = sessionStorage.getItem("dd_loaded");
    if (seen) return;
    setVisible(true);
    document.body.style.overflow = "hidden";

    let value = 0;
    const tick = setInterval(() => {
      value = Math.min(100, value + Math.random() * 16 + 6);
      setProgress(Math.round(value));
      if (value >= 100) {
        clearInterval(tick);
        setTimeout(() => {
          sessionStorage.setItem("dd_loaded", "1");
          setVisible(false);
          document.body.style.overflow = "";
        }, 420);
      }
    }, 150);

    return () => {
      clearInterval(tick);
      document.body.style.overflow = "";
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[200] grid place-items-center bg-navy"
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          aria-live="polite"
          aria-label={`Loading ${progress}%`}
        >
          <div className="flex flex-col items-center">
            <div className="relative size-[112px]">
              <svg viewBox="0 0 64 64" className="size-full">
                <defs>
                  <clipPath id="loaderDrop">
                    <path d="M32 3.5c-1.6 0-2.9 1-3.8 2.6C24.6 13 12 31.6 12 40.4 12 51.2 20.9 60 32 60s20-8.8 20-19.6c0-8.8-12.6-27.4-16.2-34.3-.9-1.6-2.2-2.6-3.8-2.6Z" />
                  </clipPath>
                  <linearGradient id="loaderFill" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#1D4ED8" />
                    <stop offset="100%" stopColor="#22D3EE" />
                  </linearGradient>
                </defs>
                <path
                  d="M32 3.5c-1.6 0-2.9 1-3.8 2.6C24.6 13 12 31.6 12 40.4 12 51.2 20.9 60 32 60s20-8.8 20-19.6c0-8.8-12.6-27.4-16.2-34.3-.9-1.6-2.2-2.6-3.8-2.6Z"
                  fill="rgba(255,255,255,0.08)"
                  stroke="rgba(56,189,248,0.5)"
                  strokeWidth="1.2"
                />
                <g clipPath="url(#loaderDrop)">
                  <motion.rect
                    x="0"
                    width="64"
                    fill="url(#loaderFill)"
                    initial={{ y: 64, height: 64 }}
                    animate={{ y: 64 - (progress / 100) * 64, height: 64 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
                  />
                  <motion.path
                    d={`M0 0 Q16 -4 32 0 T64 0`}
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="1.6"
                    fill="none"
                    animate={{ y: 64 - (progress / 100) * 64 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                </g>
              </svg>
              <span className="absolute inset-0 grid place-items-center pt-4 font-display text-sm font-bold text-white">
                {progress}%
              </span>
            </div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6 text-[11px] font-semibold uppercase tracking-[0.3em] text-sky/80"
            >
              Digital Drops
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
