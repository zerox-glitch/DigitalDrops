"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BookOpen, Download, FileText, Image, Layers, Palette, RefreshCw, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { CoverArt } from "@/components/CoverArt";
import { MicroDrop } from "@/components/WaterDrop";
import type { Product } from "@/lib/store";

const CATEGORY_ICONS: Record<string, any> = {
  ebooks: BookOpen,
  templates: FileText,
  presets: Palette,
  courses: Layers,
  printables: Download,
  "design-assets": Image,
};

export function Marquee({ items }: { items: string }) {
  const parts = items.split("·").map((s) => s.trim()).filter(Boolean);
  const reduced = useReducedMotion();
  return (
    <div className="relative overflow-hidden border-y border-mist bg-mist/50 py-3.5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-mist/90 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-mist/90 to-transparent" />
      <div
        className="flex w-max items-center gap-6 whitespace-nowrap"
        style={reduced ? undefined : { animation: "marquee 36s linear infinite" }}
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-6" aria-hidden={dup === 1}>
            {parts.map((part, i) => (
              <span key={`${dup}-${i}`} className="flex items-center gap-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-royal/80 sm:text-xs">
                {part}
                <MicroDrop size={8} className="opacity-70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CategoryGrid({ categories }: { categories: { slug: string; name: string; tagline: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
      {categories.map((category, i) => {
        const Icon = CATEGORY_ICONS[category.slug] ?? Sparkles;
        const gradients = [
          "from-[#06182E] via-[#0A2540] to-[#1D4ED8]",
          "from-[#0A2540] via-[#1D4ED8] to-[#38BDF8]",
          "from-[#1D4ED8] via-[#2563EB] to-[#22D3EE]",
          "from-[#0A2540] via-[#2563EB] to-[#38BDF8]",
          "from-[#06182E] via-[#1D4ED8] to-[#22D3EE]",
          "from-[#1D4ED8] via-[#38BDF8] to-[#E0F2FE]",
        ];
        return (
          <motion.div
            key={category.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: i * 0.06, duration: 0.5 }}
          >
            <Link
              href={`/categories/${category.slug}`}
              className={`group relative flex h-full min-h-[116px] flex-col justify-between overflow-hidden rounded-[18px] bg-gradient-to-br sm:min-h-[168px] sm:rounded-[22px] ${gradients[i % 6]} p-3.5 text-white shadow-[0_20px_45px_-30px_rgba(6,24,46,.7)] transition hover:-translate-y-1 hover:shadow-[0_28px_60px_-28px_rgba(37,99,235,.75)] sm:p-5`}
            >
              <div className="absolute -right-6 -top-6 size-24 rounded-full border border-white/20 sm:size-32" />
              <div className="absolute -right-2 top-8 size-16 rounded-full border border-white/10 sm:top-10 sm:size-20" />
              <div className="relative flex items-start justify-between">
                <span className="grid size-8 place-items-center rounded-xl bg-white/15 backdrop-blur-sm sm:size-11 sm:rounded-2xl">
                  <Icon size={16} className="sm:size-5" />
                </span>
                <ArrowUpRight size={15} className="opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 sm:size-[18px]" />
              </div>
              <div className="relative mt-3 sm:mt-6">
                <h3 className="font-display text-sm font-bold leading-tight sm:text-xl">{category.name}</h3>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/75 sm:mt-1 sm:text-[13px]">{category.tagline}</p>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}

const STEPS = [
  {
    icon: Sparkles,
    title: "Pick your product",
    body: "Browse a small, deliberate catalogue. Every file is made in-house and checked before it ships.",
  },
  {
    icon: ShieldCheck,
    title: "Check out securely",
    body: "Cards, Apple Pay and Google Pay through an encrypted checkout. No account needed to buy.",
  },
  {
    icon: Zap,
    title: "Download instantly",
    body: "Files unlock the second payment clears — and live in your library forever.",
  },
];

export function HowItWorks() {
  return (
    <div className="relative grid gap-5 md:grid-cols-3">
      <div aria-hidden className="absolute left-[16%] right-[16%] top-[54px] hidden h-px bg-gradient-to-r from-transparent via-sky/40 to-transparent md:block" />
      {STEPS.map((step, i) => (
        <motion.div
          key={step.title}
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: i * 0.12, duration: 0.55 }}
          className="relative rounded-[22px] border border-mist bg-white p-6 text-center card-hover"
        >
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-bright to-sky text-white shadow-glow">
            <step.icon size={22} />
          </span>
          <span className="absolute right-5 top-5 font-display text-3xl font-extrabold text-mist">
            0{i + 1}
          </span>
          <h3 className="mt-4 font-display text-lg font-bold text-navy">{step.title}</h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-500">{step.body}</p>
        </motion.div>
      ))}
    </div>
  );
}

const BENEFITS = [
  { icon: Zap, title: "Instant delivery", body: "Download links unlock the moment your payment clears — no waiting, no shipping." },
  { icon: ShieldCheck, title: "Secure payments", body: "PCI-compliant checkout with encrypted card handling and signed download links." },
  { icon: RefreshCw, title: "Zero-friction access", body: "No accounts or passwords to remember. Direct download links arrive in your inbox instantly." },
  { icon: Sparkles, title: "Free updates", body: "Every new edition and revision lands in your library automatically, at no cost." },
];

export function Benefits() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {BENEFITS.map((benefit, i) => (
        <motion.div
          key={benefit.title}
          initial={{ opacity: 0, x: i % 2 === 0 ? -16 : 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: i * 0.07, duration: 0.5 }}
          className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky/25 to-aqua/20 text-aqua">
            <benefit.icon size={18} />
          </span>
          <div>
            <h3 className="font-display text-[15px] font-bold text-white">{benefit.title}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{benefit.body}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function FloatingProductStack({ products }: { products: Product[] }) {
  return (
    <div className="relative mx-auto grid max-w-[380px] grid-cols-2 gap-3">
      {products.slice(0, 4).map((product, i) => (
        <motion.div
          key={product.id}
          animate={{ y: [0, i % 2 === 0 ? -10 : 10, 0] }}
          transition={{ duration: 7 + i, repeat: Infinity, ease: "easeInOut" }}
          className={i % 2 === 0 ? "mt-6" : ""}
        >
          <Link href={`/shop/${product.slug}`} className="block overflow-hidden rounded-2xl border border-white/15 shadow-xl">
            <div className="aspect-[4/3]">
              <CoverArt product={product} size="thumb" />
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
