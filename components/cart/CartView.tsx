"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Download, ShieldCheck, Tag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useShop } from "@/components/providers";
import { CoverArt } from "@/components/CoverArt";
import { DropEmpty } from "@/components/CartDrawer";

export function CartView({ currencySymbol, taxPercent }: { currencySymbol: string; taxPercent: number }) {
  const { cart, removeFromCart, cartSubtotal, clearCart } = useShop();
  const tax = Math.round((cartSubtotal * (taxPercent || 0)) / 100);

  if (!cart.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-mist bg-mist/20 py-20 text-center">
        <DropEmpty />
        <h2 className="mt-5 font-display text-2xl font-bold text-navy">Your cart is empty</h2>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Nothing in here yet. The bestsellers are a good place to start — most people buy two.
        </p>
        <Link href="/shop" className="btn btn-primary mt-6">
          Shop the collection <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {cart.map((item) => (
              <motion.li
                key={item.id}
                layout
                exit={{ opacity: 0, x: -30, height: 0 }}
                className="flex flex-col gap-4 rounded-2xl border border-mist bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl">
                  <CoverArt
                    product={{ ...item, category: "", art_seed: item.cover?.seed ?? 1, file_format: item.format ?? "PDF" }}
                    size="thumb"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/shop/${item.slug}`} className="font-display text-[15px] font-bold text-navy hover:text-royal">
                    {item.title}
                  </Link>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Download size={11} /> Instant download · {item.format || "PDF"}
                  </p>
                  <p className="mt-1.5 text-[11px] text-slate-500">Digital product — quantity 1</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="font-display text-lg font-extrabold text-navy">
                    {currencySymbol}
                    {(item.price_cents / 100).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 transition hover:text-rose-500"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <div className="mt-4 flex items-center justify-between">
          <Link href="/shop" className="text-xs font-semibold text-royal hover:underline">
            ← Continue shopping
          </Link>
          <button onClick={clearCart} className="text-xs text-slate-400 hover:text-rose-500">
            Empty cart
          </button>
        </div>
      </div>

      <aside className="h-fit rounded-2xl border border-mist bg-white p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-bold text-navy">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <dt>Subtotal</dt>
            <dd>{currencySymbol}{(cartSubtotal / 100).toFixed(2)}</dd>
          </div>
          {taxPercent > 0 && (
            <div className="flex justify-between text-slate-600">
              <dt>Tax ({taxPercent}%)</dt>
              <dd>{currencySymbol}{(tax / 100).toFixed(2)}</dd>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <dt>Delivery</dt>
            <dd className="font-semibold text-aqua">Instant</dd>
          </div>
          <div className="flex justify-between border-t border-mist pt-3 font-display text-lg font-extrabold text-navy">
            <dt>Total</dt>
            <dd>{currencySymbol}{((cartSubtotal + tax) / 100).toFixed(2)}</dd>
          </div>
        </dl>
        <Link href="/checkout" className="btn btn-primary mt-5 w-full">
          Checkout <ArrowRight size={16} />
        </Link>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck size={12} /> Encrypted checkout · cards & wallets
        </p>
        <PromoHint />
      </aside>
    </div>
  );
}

function PromoHint() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 border-t border-mist pt-3">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between text-[11px] font-semibold text-slate-500">
        <span className="flex items-center gap-1.5"><Tag size={12} /> Have a code?</span>
        {open ? <X size={12} /> : <span className="text-royal">Apply at checkout</span>}
      </button>
      {open && (
        <p className="mt-2 rounded-lg bg-mist/50 p-2 text-[11px] leading-relaxed text-slate-500">
          Enter your code on the checkout page. Newsletter subscribers get <strong>DROP10</strong> for 10% off any order.
        </p>
      )}
    </div>
  );
}
