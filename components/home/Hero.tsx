"use client";

import Link from "next/link";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Download, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MicroDrop } from "@/components/WaterDrop";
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
  const cardShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const cardShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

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

        {/* Interactive auto-switching 3D stacked book card deck */}
        <HeroCardStack featured={featured} currencySymbol={currencySymbol} reduced={!!reduced} shiftX={cardShiftX} shiftY={cardShiftY} />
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

function HeroCardStack({
  featured,
  currencySymbol,
  reduced,
  shiftX,
  shiftY,
}: {
  featured: Product[];
  currencySymbol: string;
  reduced: boolean;
  shiftX: MotionValue<number>;
  shiftY: MotionValue<number>;
}) {
  const deck = featured.slice(0, 4);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduced || paused || deck.length <= 1) return;
    const id = setInterval(() => {
      setActive((i) => (i + 1) % deck.length);
    }, 3600);
    return () => clearInterval(id);
  }, [reduced, paused, deck.length]);

  if (deck.length === 0) {
    return (
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col items-center">
        <div className="w-full overflow-hidden rounded-[28px] border border-white/20 bg-white/10 p-6 text-center shadow-[0_30px_70px_-24px_rgba(4,18,40,0.9)] backdrop-blur-xl">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-bright to-aqua text-white shadow-lg">
            <BookOpen size={26} />
          </div>
          <p className="mt-5 font-display text-xl font-bold text-white">Next Digital Book Drop</p>
          <p className="mt-2 text-sm text-sky-100/75">
            New digital books are being prepared. Add books from your admin panel to feature them in this stack.
          </p>
        </div>
      </div>
    );
  }

  const prev = () => setActive((i) => (i - 1 + deck.length) % deck.length);
  const next = () => setActive((i) => (i + 1) % deck.length);

  return (
    <div
      className="relative mx-auto w-full max-w-[420px] pb-14 pt-2 sm:pr-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Ambient aquatic glow behind the deck */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle at 50% 45%, rgba(56,189,248,0.42), transparent 70%)" }}
      />

      <motion.div
        style={{ x: reduced ? 0 : shiftX, y: reduced ? 0 : shiftY }}
        className="relative h-[400px] w-full sm:h-[430px]"
      >
        {deck.map((product, idx) => {
          const offset = (idx - active + deck.length) % deck.length;
          const isFront = offset === 0;
          const layerScale = Math.max(0.8, 1 - offset * 0.065);
          const layerX = offset * 22;
          const layerY = offset * 14;
          const layerRotate = offset * 3.5;
          const layerOpacity = Math.max(0.35, 1 - offset * 0.22);

          return (
            <motion.div
              key={product.id}
              initial={false}
              animate={{
                scale: layerScale,
                x: layerX,
                y: layerY,
                rotate: layerRotate,
                opacity: layerOpacity,
                zIndex: deck.length - offset,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={() => {
                if (!isFront) setActive(idx);
              }}
              className={`absolute inset-0 origin-bottom-left ${isFront ? "" : "cursor-pointer"}`}
            >
              <div
                className={`flex h-full flex-col overflow-hidden rounded-[26px] border p-3 shadow-[0_32px_70px_-24px_rgba(4,18,40,0.95)] backdrop-blur-xl transition-colors ${
                  isFront
                    ? "border-sky/45 bg-gradient-to-b from-white/18 to-ocean/90"
                    : "border-white/20 bg-ocean/80 hover:border-sky/40"
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px]">
                  <CoverArt product={product} />
                  {product.badge && (
                    <span className="absolute left-3 top-3 rounded-full bg-navy/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-aqua backdrop-blur-md">
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between px-2 pb-1 pt-3.5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sky">
                      {product.category_name ?? product.category}
                    </p>
                    <h3 className="mt-1 line-clamp-1 font-display text-lg font-extrabold text-white sm:text-xl">
                      {product.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-sky-100/75">
                      {product.subtitle}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/12 pt-3">
                    <div>
                      <span className="font-display text-xl font-extrabold text-white">
                        {money(product.price_cents, currencySymbol)}
                      </span>
                      <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-aqua">
                        Instant PDF
                      </span>
                    </div>
                    {isFront && (
                      <Link
                        href={`/shop/${product.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-bright to-aqua px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
                      >
                        View book <ArrowRight size={13} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Deck controls */}
      {deck.length > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3 sm:pr-6">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous book"
            className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-sky hover:bg-white/20"
          >
            <ChevronLeft size={15} />
          </button>
          <div className="flex items-center gap-1.5">
            {deck.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${item.title}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === active ? "w-6 bg-aqua" : "w-1.5 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next book"
            className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-sky hover:bg-white/20"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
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
