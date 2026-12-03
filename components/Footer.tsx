"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Github, Instagram, Mail, Twitter } from "lucide-react";
import { Logo } from "./Logo";
import { MicroDrop } from "./WaterDrop";
import { useShop } from "./providers";

export function Footer({
  categories,
  supportEmail,
  footerNote,
  storeName,
}: {
  categories: { slug: string; name: string }[];
  supportEmail: string;
  footerNote: string;
  storeName: string;
}) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useShop();

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("That email doesn't look right.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
      toast({ title: "You're on the list", message: "Free product lands on the first of every month.", tone: "success" });
    } catch {
      setError("Something went wrong. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <footer className="relative overflow-hidden bg-ocean pb-8 pt-20 text-slate-soft">
      {/* Full-footer watery wave & caustic aquatic atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Deep watery gradient sheen */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(14, 74, 138, 0.35) 0%, rgba(10, 37, 64, 0.15) 45%, rgba(6, 24, 46, 0.55) 100%)",
          }}
        />
        {/* Upper flowing wave ribbon across full width */}
        <div className="wave-layer-footer-a absolute inset-x-0 top-0 flex h-[58%] w-[200%] opacity-25">
          <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-full w-1/2 shrink-0">
            <path
              d="M0 70 C200 10, 400 130, 600 68 C800 6, 1000 126, 1200 70 L1200 220 L0 220 Z"
              fill="url(#footerWaveFullA1)"
            />
            <defs>
              <linearGradient id="footerWaveFullA1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-full w-1/2 shrink-0">
            <path
              d="M0 70 C200 10, 400 130, 600 68 C800 6, 1000 126, 1200 70 L1200 220 L0 220 Z"
              fill="url(#footerWaveFullA2)"
            />
            <defs>
              <linearGradient id="footerWaveFullA2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Lower counter-drifting ocean wave across full width */}
        <div className="wave-layer-footer-b absolute inset-x-0 bottom-0 flex h-[62%] w-[200%] opacity-22">
          <svg viewBox="0 0 1200 240" preserveAspectRatio="none" className="h-full w-1/2 shrink-0">
            <path
              d="M0 95 C220 160, 420 25, 640 90 C860 155, 1040 30, 1200 95 L1200 240 L0 240 Z"
              fill="url(#footerWaveFullB1)"
            />
            <defs>
              <linearGradient id="footerWaveFullB1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0A2540" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          <svg viewBox="0 0 1200 240" preserveAspectRatio="none" className="h-full w-1/2 shrink-0">
            <path
              d="M0 95 C220 160, 420 25, 640 90 C860 155, 1040 30, 1200 95 L1200 240 L0 240 Z"
              fill="url(#footerWaveFullB2)"
            />
            <defs>
              <linearGradient id="footerWaveFullB2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0A2540" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Luminous water-surface top hairline */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky/50 to-transparent" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, #1D4ED8 0%, transparent 70%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 right-0 size-[380px] rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, #22D3EE 0%, transparent 70%)" }}
      />

      <div className="container-drops relative">
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-[1.2fr_1fr_1fr_1.3fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-[260px] text-sm leading-relaxed text-slate-soft">
              Great digital books, delivered drop by drop. Made by an independent studio that cares about every page.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                { icon: Twitter, label: "Twitter" },
                { icon: Instagram, label: "Instagram" },
                { icon: Github, label: "GitHub" },
                { icon: Mail, label: "Email", href: `mailto:${supportEmail}` },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href ?? "#"}
                  aria-label={label}
                  className="grid size-9 place-items-center rounded-full border border-white/15 text-slate-soft transition hover:-translate-y-0.5 hover:border-sky hover:text-sky"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Shop links">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="transition hover:text-sky">All products</Link>
              </li>
              {categories.slice(0, 4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/categories/${c.slug}`} className="transition hover:text-sky">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company links">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">Studio</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/about" className="transition hover:text-sky">About</Link></li>
              <li><Link href="/contact" className="transition hover:text-sky">Contact</Link></li>
              <li><Link href="/contact#faq" className="transition hover:text-sky">FAQ</Link></li>
              <li><Link href="/terms" className="transition hover:text-sky">Terms & licence</Link></li>
              <li><Link href="/account/wishlist" className="transition hover:text-sky">Wishlist</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
              One free drop a month
            </h3>
            <p className="mt-3 text-sm">No noise. Just one good product, every month.</p>
            {done ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex items-center gap-2 rounded-2xl border border-aqua/40 bg-aqua/10 px-4 py-3 text-sm text-aqua"
              >
                <Check size={16} /> You're in. Check your inbox.
              </motion.div>
            ) : (
              <form onSubmit={subscribe} className="mt-4">
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1 pl-4 focus-within:border-sky/60">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                    aria-label="Email address"
                    className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    aria-label="Subscribe"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-bright to-sky text-white transition hover:brightness-110 disabled:opacity-60"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
                {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
              </form>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 pt-6 text-center">
          <p className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <MicroDrop size={10} /> {footerNote}
          </p>
          <div className="flex items-center gap-3">
            {["VISA", "MC", "AMEX", "STRIPE", "APPLE PAY"].map((p) => (
              <span
                key={p}
                className="rounded-md border border-white/12 px-2 py-1 text-[9px] font-bold tracking-wider text-slate-400"
              >
                {p}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} {storeName}. All rights reserved.</span>
            <Link href="/terms" className="hover:text-sky">Terms</Link>
            <Link href="/terms#privacy" className="hover:text-sky">Privacy</Link>
            <Link href="/contact" className="hover:text-sky">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
