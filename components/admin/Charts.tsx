"use client";

import { motion, useReducedMotion } from "framer-motion";

export type Point = { label: string; value: number };

/** Dependency-free SVG area chart with a springy draw-in. */
export function AreaChart({ data, height = 190, currencySymbol = "$" }: { data: Point[]; height?: number; currencySymbol?: string }) {
  const reduced = useReducedMotion();
  const max = Math.max(...data.map((d) => d.value), 1);
  const width = 640;
  const pad = 8;
  const step = data.length > 1 ? (width - pad * 2) / (data.length - 1) : 0;
  const points = data.map((d, i) => ({
    x: pad + i * step,
    y: height - pad - (d.value / max) * (height - pad * 2 - 16),
    ...d,
  }));

  const line = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(" ");

  const area = `${line} L ${points[points.length - 1].x} ${height - pad} L ${points[0].x} ${height - pad} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Sales over time">
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line
            key={g}
            x1={pad}
            x2={width - pad}
            y1={pad + (height - pad * 2) * g}
            y2={pad + (height - pad * 2) * g}
            stroke="#E0F2FE"
            strokeDasharray="4 6"
          />
        ))}
        <motion.path
          d={area}
          fill="url(#areaFill)"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke="url(#lineStroke)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 as any }}
          animate={{ pathLength: 1 as any }}
          transition={{ duration: 1.3, ease: "easeInOut" }}
        />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke="#2563EB" strokeWidth="2" />
            {(i === 0 || i === points.length - 1 || i === Math.floor(points.length / 2)) && (
              <text x={p.x} y={height - 1} textAnchor="middle" fontSize="9" fill="#94A3B8">
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      <p className="mt-1 text-center text-[10.5px] text-slate-400">
        Peak {currencySymbol}
        {max.toLocaleString("en-US", { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

export function BarList({
  data,
  currencySymbol = "$",
  tone = "blue",
}: {
  data: { label: string; value: number; sub?: string }[];
  currencySymbol?: string;
  tone?: "blue" | "aqua";
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className="space-y-2.5">
      {data.map((item, i) => (
        <li key={item.label}>
          <div className="flex items-center justify-between gap-3 text-[12px]">
            <span className="min-w-0 truncate font-medium text-navy">{item.label}</span>
            <span className="shrink-0 font-semibold text-slate-500">
              {currencySymbol}
              {(item.value / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-mist">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / max) * 100}%` }}
              transition={{ duration: 0.7, delay: i * 0.05, ease: "easeOut" }}
              className={`h-full rounded-full ${
                tone === "blue" ? "bg-gradient-to-r from-royal to-bright" : "bg-gradient-to-r from-bright to-aqua"
              }`}
            />
          </div>
        </li>
      ))}
      {data.length === 0 && <li className="py-4 text-center text-[12px] text-slate-400">No sales yet.</li>}
    </ul>
  );
}

export function DonutChart({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const colors = ["#1D4ED8", "#2563EB", "#38BDF8", "#22D3EE", "#0A2540", "#94A3B8"];
  let offset = 0;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 120 120" className="size-32 shrink-0 -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#E0F2FE" strokeWidth="16" />
        {data.map((d, i) => {
          const length = (d.value / total) * circumference;
          const dash = `${length} ${circumference - length}`;
          const el = (
            <motion.circle
              key={d.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={colors[i % colors.length]}
              strokeWidth="16"
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
            />
          );
          offset += length;
          return el;
        })}
      </svg>
      <ul className="space-y-1.5">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2 text-[11.5px] text-slate-600">
            <span className="size-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
            <span className="font-medium text-navy">{d.label}</span>
            <span className="text-slate-400">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
