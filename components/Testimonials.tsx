"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Stars } from "./ProductCard";

const TESTIMONIALS = [
  {
    name: "Maya Rodrigues",
    role: "Brand designer, Lisbon",
    rating: 5,
    quote:
      "I bought the UI Kit for one client project and ended up rebuilding my whole studio site with it. It's the rare download that makes you better at your job.",
  },
  {
    name: "Daniel Kessler",
    role: "Newsletter writer, Berlin",
    rating: 5,
    quote:
      "The writing guide reads like a person talking, not a funnel. I rewrote my welcome email the same evening and doubled my reply rate.",
  },
  {
    name: "Priya Shah",
    role: "Photographer, Oakland",
    rating: 5,
    quote:
      "Presets that actually survive real weddings. Skin stays skin. I've stopped editing colour by hand entirely.",
  },
  {
    name: "Tom Whitfield",
    role: "Founder, small studio",
    rating: 4,
    quote:
      "Checkout took fifteen seconds and the file was on my desktop before the confirmation email arrived. That's how it should work.",
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Testimonials() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {TESTIMONIALS.map((t, i) => (
        <motion.figure
          key={t.name}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ delay: i * 0.08, duration: 0.5 }}
          className="relative flex h-full flex-col rounded-[22px] border border-mist bg-white p-6 card-hover"
        >
          <Quote size={26} className="text-mist" aria-hidden />
          <blockquote className="mt-3 flex-1 text-[14.5px] leading-relaxed text-slate-600">
            “{t.quote}”
          </blockquote>
          <figcaption className="mt-5 flex items-center gap-3 border-t border-mist pt-4">
            <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-royal to-sky text-xs font-bold text-white">
              {initials(t.name)}
            </span>
            <span>
              <span className="block text-sm font-semibold text-navy">{t.name}</span>
              <span className="block text-[11px] text-slate-400">{t.role}</span>
            </span>
            <span className="ml-auto">
              <Stars rating={t.rating} size={12} />
            </span>
          </figcaption>
        </motion.figure>
      ))}
    </div>
  );
}
