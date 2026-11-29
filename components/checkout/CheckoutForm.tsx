"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Check, CreditCard, Lock, ShieldCheck, Sparkles, Tag, Wallet } from "lucide-react";
import { useShop } from "@/components/providers";
import { CoverArt } from "@/components/CoverArt";
import { money } from "@/lib/money";

type Props = {
  currencySymbol: string;
  stripeEnabled: boolean;
  user: { name: string; email: string } | null;
};

export function CheckoutForm({ currencySymbol, stripeEnabled, user }: Props) {
  const { cart, cartSubtotal, clearCart, toast } = useShop();
  const router = useRouter();
  const [form, setForm] = useState({ email: user?.email ?? "", name: user?.name ?? "" });
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [agree, setAgree] = useState(false);

  const discount = applied?.discount ?? 0;
  const total = Math.max(0, cartSubtotal - discount);

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setCouponError("");
    if (!coupon.trim()) return;
    setCouponLoading(true);
    try {
      const res = await fetch("/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: coupon, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "That code is not valid.");
      setApplied({ code: data.code, discount: data.discount });
      toast({ title: "Coupon applied", message: `${data.code} · saved ${money(data.discount, currencySymbol)}`, tone: "success" });
    } catch (err) {
      setApplied(null);
      setCouponError((err as Error).message);
    } finally {
      setCouponLoading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!agree) {
      setError("Please accept the licence terms to continue.");
      return;
    }
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          name: form.name,
          items: cart.map((c) => ({ id: c.id })),
          coupon: applied?.code ?? "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout could not start.");

      if (data.mode === "stripe" && data.url) {
        window.location.href = data.url;
        return;
      }

      // direct mode: complete the order immediately (no Stripe keys configured)
      const complete = await fetch("/api/checkout/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: data.orderId,
          email: form.email,
          name: form.name,
          items: cart.map((c) => c.id),
          coupon: applied?.code ?? "",
        }),
      });
      const result = await complete.json();
      if (!complete.ok) throw new Error(result.error || "Could not complete the order.");
      clearCart();
      router.push(`/checkout/success?order=${result.orderId}`);
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-mist bg-mist/20 py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-navy">Nothing to check out</h2>
        <p className="mt-2 text-sm text-slate-500">Add a product and the checkout will appear here.</p>
        <Link href="/shop" className="btn btn-primary mt-6">
          Browse the shop <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <section className="rounded-2xl border border-mist bg-white p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
            <span className="grid size-6 place-items-center rounded-full bg-royal text-[11px] font-bold text-white">1</span>
            Your details
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            We email the download links here. No account needed — you can create one after.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@studio.com"
                className="field"
                autoComplete="email"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Full name</span>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Alex Rivera"
                className="field"
                autoComplete="name"
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-mist bg-white p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
            <span className="grid size-6 place-items-center rounded-full bg-royal text-[11px] font-bold text-white">2</span>
            Payment
          </h2>
          {stripeEnabled ? (
            <p className="mt-2 text-xs text-slate-500">
              You&apos;ll be redirected to Stripe&apos;s secure checkout to pay by card, Apple Pay or Google Pay.
            </p>
          ) : (
            <div className="mt-3 rounded-xl border border-sky/40 bg-sky/5 p-3 text-[12px] leading-relaxed text-ocean">
              <strong className="flex items-center gap-1.5 text-navy">
                <Sparkles size={13} className="text-royal" /> Test mode
              </strong>
              Stripe keys aren&apos;t configured on this deployment, so this order completes in direct mode: downloads unlock
              immediately and no card is charged. Add <code className="rounded bg-white px-1">STRIPE_SECRET_KEY</code> and
              this same button becomes a real Stripe Checkout.
            </div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { icon: CreditCard, label: "Card" },
              { icon: Wallet, label: "Apple Pay" },
              { icon: Wallet, label: "Google Pay" },
              { icon: Lock, label: "SSL" },
            ].map((method) => (
              <div
                key={method.label}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-mist bg-mist/30 py-2.5 text-[11px] font-semibold text-slate-600"
              >
                <method.icon size={13} /> {method.label}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-mist bg-white p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
            <span className="grid size-6 place-items-center rounded-full bg-royal text-[11px] font-bold text-white">3</span>
            Review
          </h2>
          <ul className="mt-3 divide-y divide-mist">
            {cart.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg">
                  <CoverArt
                    product={{ ...item, category: "", art_seed: item.cover?.seed ?? 1, file_format: item.format ?? "PDF" }}
                    size="thumb"
                  />
                </div>
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-navy">{item.title}</span>
                <span className="text-[13px] font-semibold text-slate-600">{money(item.price_cents, currencySymbol)}</span>
              </li>
            ))}
          </ul>
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-mist/40 p-3 text-[12px] leading-relaxed text-slate-600">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 size-4 rounded border-slate-300 accent-royal"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-royal hover:underline">
                personal licence
              </Link>{" "}
              and understand digital files are delivered instantly.
            </span>
          </label>
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-mist bg-white p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-bold text-navy">Order summary</h2>

        <form onSubmit={applyCoupon} className="mt-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                placeholder="Promo code"
                className="field !py-2 !pl-8 !text-xs"
                aria-label="Promo code"
              />
            </div>
            <button type="submit" disabled={couponLoading} className="btn btn-ghost !px-3 !py-2 !text-xs">
              {couponLoading ? "…" : "Apply"}
            </button>
          </div>
          {couponError && <p className="mt-1.5 text-[11px] text-rose-500">{couponError}</p>}
          {applied && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-600"
            >
              <Check size={11} /> {applied.code} applied — you save {money(applied.discount, currencySymbol)}
            </motion.p>
          )}
        </form>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <dt>Subtotal</dt>
            <dd>{money(cartSubtotal, currencySymbol)}</dd>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <dt>Discount</dt>
              <dd>−{money(discount, currencySymbol)}</dd>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <dt>Delivery</dt>
            <dd className="font-semibold text-aqua">Instant</dd>
          </div>
          <div className="flex justify-between border-t border-mist pt-3 font-display text-lg font-extrabold text-navy">
            <dt>Total</dt>
            <dd>{money(total, currencySymbol)}</dd>
          </div>
        </dl>

        {error && (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-50 p-2.5 text-[11.5px] text-rose-600">
            <AlertCircle size={13} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="btn btn-primary mt-4 w-full !py-3.5">
          {submitting ? "Processing…" : stripeEnabled ? "Pay with Stripe" : "Complete order"} <ArrowRight size={16} />
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck size={12} /> Secure, encrypted checkout
        </p>
      </aside>
    </form>
  );
}
