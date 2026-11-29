"use client";

import Link from "next/link";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Download, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DropShape, MicroDrop } from "@/components/WaterDrop";
import { CoverArt } from "@/components/CoverArt";
import { money } from "@/lib/money";
import type { Product } from "@/lib/store";

type Props = {
  headline: string;
  eyebrow: string;
  sub: string;
  primaryCta: string;
  secondaryCta: string;
  stats: { products: number; customers: number; rating: number; downloads: number };
  featured: Product[];
  currencySymbol: string;
};

export function Hero({ headline, eyebrow, sub, primaryCta, secondaryCta, stats, featured, currencySymbol }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const orbY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const cardShiftX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const cardShiftY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);
  const dropShiftX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const dropShiftY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  const words = headline.split(" ");

  return (
    <section
      ref={ref}
      data-hero-area
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero-gradient relative -mt-[68px] overflow-hidden pb-20 pt-[132px] text-white sm:pb-24"
      aria-labelledby="hero-heading"
    >
      {/* floating droplets + glowing orbs */}
      <motion.div aria-hidden style={{ y: reduced ? 0 : orbY }} className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 size-[380px] rounded-full bg-royal/40 blur-[110px]" />
        <div className="absolute right-0 top-28 size-[460px] rounded-full bg-sky/20 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 size-[280px] rounded-full bg-aqua/15 blur-[100px]" />
        {[
          { top: "18%", left: "8%", size: 14, delay: 0 },
          { top: "62%", left: "16%", size: 9, delay: 1.4 },
          { top: "30%", left: "88%", size: 11, delay: 0.7 },
          { top: "74%", left: "78%", size: 16, delay: 2.1 },
          { top: "12%", left: "58%", size: 8, delay: 1.1 },
        ].map((d, i) => (
          <motion.span
            key={i}
            className="absolute"
            style={{ top: d.top, left: d.left }}
            animate={reduced ? {} : { y: [0, -22, 0], opacity: [0.25, 0.6, 0.25] }}
            transition={{ duration: 6 + i, repeat: Infinity, delay: d.delay, ease: "easeInOut" }}
          >
            <MicroDrop size={d.size} color="#7DD3FC" />
          </motion.span>
        ))}
      </motion.div>

      <motion.div style={{ opacity: reduced ? 1 : fade }} className="container-drops relative grid items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky backdrop-blur-md"
          >
            <Sparkles size={12} />
            {eyebrow}
          </motion.div>

          <h1
            id="hero-heading"
            className="mt-5 font-display text-[clamp(2.4rem,5.6vw,4.3rem)] font-extrabold leading-[1.02] text-white"
          >
            {words.map((word, i) => (
              <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-1 pr-[0.28em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={reduced ? false : { y: "110%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.75, delay: 0.15 + i * 0.075, ease: [0.22, 1, 0.36, 1] }}
                >
                  {["Premium", "digital", "products."].includes(word) ? (
                    <span className={word === "products." ? "text-gradient" : ""}>{word}</span>
                  ) : (
                    word
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-5 max-w-[520px] text-[15px] leading-relaxed text-slate-soft sm:text-base"
          >
            {sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.72, type: "spring", stiffness: 160 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link href="/shop" className="btn btn-primary !px-6 !py-3.5">
              {primaryCta} <ArrowRight size={17} />
            </Link>
            <Link href="/categories" className="btn btn-ghost-light !px-6 !py-3.5">
              {secondaryCta}
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] text-slate-400"
          >
            <span className="flex items-center gap-1.5">
              <Download size={13} className="text-aqua" /> Instant delivery
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-aqua" /> Secure checkout
            </span>
            <span className="flex items-center gap-1.5">
              <Star size={13} className="text-aqua" /> Lifetime updates
            </span>
          </motion.div>
        </div>

        {/* droplet visual with floating product cards */}
        <div className="relative mx-auto aspect-square w-full max-w-[460px]">
          <motion.div
            className="absolute inset-[14%] rounded-full"
            style={{ background: "radial-gradient(circle at 50% 50%, rgba(56,189,248,.4), transparent 68%)", filter: "blur(10px)" }}
            animate={reduced ? {} : { scale: [1, 1.07, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              aria-hidden
              className="absolute left-1/2 top-1/2 rounded-full border border-sky/25"
              style={{ width: `${44 + i * 18}%`, aspectRatio: "1", x: "-50%", y: "-50%" }}
              animate={reduced ? {} : { scale: [0.95, 1.05, 0.95], opacity: [0.55, 0.12, 0.55] }}
              transition={{ duration: 10 + i * 2.5, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
          <motion.div
            className="absolute left-1/2 top-1/2 z-10"
            style={{
              x: "-50%",
              y: "-50%",
              translateX: reduced ? 0 : dropShiftX,
              translateY: reduced ? 0 : dropShiftY,
            }}
            animate={reduced ? {} : { y: ["-52%", "-47%", "-52%"], rotate: [-3, 3, -3] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          >
            <DropShape size={210} idle interactive />
          </motion.div>

          {featured.slice(0, 3).map((product, i) => {
            const positions = [
              { top: "4%", left: "0%", rotate: -6, depth: 1 },
              { bottom: "10%", left: "-2%", rotate: 5, depth: 1.6 },
              { top: "18%", right: "-4%", rotate: 7, depth: 2.2 },
            ];
            const pos = positions[i];
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 26, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.9 + i * 0.16, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
                style={{
                  ...pos,
                  rotate: pos.rotate,
                  translateX: reduced ? 0 : cardShiftX,
                  translateY: reduced ? 0 : cardShiftY,
                }}
                className="absolute z-20 w-[42%] max-w-[190px]"
              >
                <motion.div
                  animate={reduced ? {} : { y: [0, -10 * pos.depth, 0] }}
                  transition={{ duration: 6 + i * 1.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Link
                    href={`/shop/${product.slug}`}
                    className="group block overflow-hidden rounded-2xl border border-white/25 bg-white/10 p-1.5 shadow-[0_24px_50px_-24px_rgba(6,24,46,.9)] backdrop-blur-md transition hover:-translate-y-1 hover:border-sky/70"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-xl">
                      <CoverArt product={product} size="thumb" />
                    </div>
                    <div className="px-1.5 py-1.5">
                      <p className="line-clamp-1 text-[11px] font-semibold text-white">{product.title}</p>
                      <p className="text-[10px] font-bold text-aqua">{money(product.price_cents, currencySymbol)}</p>
                    </div>
                  </Link>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* wave divider */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-12 w-full text-white sm:h-16"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          fill="currentColor"
          d="M0 64c120-32 240-32 360 0s240 32 360 0 240-32 360 0 240 32 360 0v56H0V64Z"
        />
      </svg>
    </section>
  );
}

export function StatsRow({ stats, tone = "light" }: { stats: { products: number; customers: number; rating: number; downloads: number }; tone?: "light" | "dark" }) {
  const items = [
    { label: "Products sold", value: stats.downloads.toLocaleString(), suffix: "+" },
    { label: "Happy customers", value: stats.customers.toLocaleString(), suffix: "+" },
    { label: "Average rating", value: stats.rating.toFixed(1), suffix: "/5" },
    { label: "Instant downloads", value: stats.products.toString(), suffix: " live" },
  ];
  return (
    <dl className={`grid grid-cols-2 gap-4 sm:grid-cols-4 ${tone === "dark" ? "text-white" : "text-navy"}`}>
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08, duration: 0.5 }}
          className={`rounded-2xl border p-4 text-center ${tone === "dark" ? "border-white/15 bg-white/5" : "border-mist bg-white"}`}
        >
          <dd className={`font-display text-2xl font-extrabold ${tone === "dark" ? "text-white" : "text-navy"}`}>
            <Counter value={item.value} />
            <span className="text-sky">{item.suffix}</span>
          </dd>
          <dt className={`mt-1 text-[11px] uppercase tracking-[0.14em] ${tone === "dark" ? "text-slate-400" : "text-slate-500"}`}>
            {item.label}
          </dt>
        </motion.div>
      ))}
    </dl>
  );
}

function Counter({ value }: { value: string }) {
  const target = Number(value.replace(/[^0-9.]/g, ""));
  const decimals = value.includes(".") ? 1 : 0;
  return <AnimatedNumber value={target} decimals={decimals} />;
}

function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    const duration = 1300;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, reduced]);

  return (
    <span ref={ref}>
      {display.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
}
