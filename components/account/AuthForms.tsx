"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { DropShape } from "@/components/WaterDrop";
import { useShop } from "@/components/providers";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { toast } = useShop();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      toast({ title: mode === "login" ? "Welcome back" : "Account created", tone: "success" });
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-[28px] border border-mist bg-white shadow-[0_40px_80px_-60px_rgba(6,24,46,.6)] md:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy via-ocean to-royal p-8 text-white md:flex">
        <div aria-hidden className="absolute -right-10 -top-10 size-56 rounded-full bg-sky/20 blur-3xl" />
        <div className="relative">
          <DropShape size={54} idle />
          <h2 className="mt-5 font-display text-2xl font-extrabold">
            {mode === "login" ? "Your library is waiting." : "One account, every file."}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {mode === "login"
              ? "Sign in to re-download purchases, save wishlists and leave reviews."
              : "Buy once and every future product stays in one calm place. No newsletters unless you ask."}
          </p>
        </div>
        <ul className="relative mt-8 space-y-2.5 text-[12.5px] text-slate-300">
          {["Lifetime re-downloads", "Wishlist synced to your account", "Order history and invoices", "Verified review badges"].map(
            (item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-aqua" /> {item}
              </li>
            )
          )}
        </ul>
      </div>

      <div className="p-6 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-navy">
          {mode === "login" ? "Sign in" : "Create your account"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {mode === "login" ? "Welcome back to Digital Drops." : "Takes about fifteen seconds."}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "signup" && (
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Name</span>
              <input
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="field"
                placeholder="Alex Rivera"
                autoComplete="name"
              />
            </label>
          )}
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Email</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="field"
              placeholder="you@studio.com"
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Password {mode === "signup" && <span className="normal-case text-slate-400">(8+ characters)</span>}
            </span>
            <span className="relative block">
              <input
                required
                minLength={mode === "signup" ? 8 : 1}
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="field !pr-10"
                placeholder="••••••••"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg bg-rose-50 px-3 py-2 text-[12px] text-rose-600"
            >
              {error}
            </motion.p>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary w-full !py-3">
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={15} />
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          {mode === "login" ? (
            <>
              New here?{" "}
              <Link href="/account/signup" className="font-semibold text-royal hover:underline">
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have one?{" "}
              <Link href="/account/login" className="font-semibold text-royal hover:underline">
                Sign in
              </Link>
            </>
          )}
        </p>
        <p className="mt-3 text-center text-[11px] text-slate-400">
          Guests can check out without an account —{" "}
          <Link href="/shop" className="text-royal hover:underline">
            shop as a guest
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
