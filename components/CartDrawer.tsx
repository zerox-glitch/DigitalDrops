"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Download, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useShop } from "./providers";
import { CoverArt } from "./CoverArt";
import { money } from "@/lib/money";

export function CartDrawer({ currencySymbol = "$" }: { currencySymbol?: string }) {
  const { cart, cartOpen, setCartOpen, removeFromCart, cartSubtotal, cartCount } = useShop();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCartOpen]);

  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[100] bg-navy/45 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            aria-hidden
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="fixed inset-y-0 right-0 z-[101] flex w-[min(420px,100vw)] flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <header className="flex items-center justify-between border-b border-mist px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag size={18} className="text-royal" />
                <h2 className="font-display text-lg font-bold text-navy">Your cart</h2>
                <span className="rounded-full bg-mist px-2 py-0.5 text-xs font-semibold text-royal">
                  {cartCount}
                </span>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="grid size-9 place-items-center rounded-full text-slate-500 transition hover:bg-mist hover:text-navy"
              >
                <X size={18} />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <DropEmpty />
                  <p className="mt-4 font-display text-lg font-bold text-navy">Your cart is empty</p>
                  <p className="mt-1 max-w-[240px] text-sm text-slate-500">
                    Good things live one click away. Start with the bestsellers.
                  </p>
                  <Link href="/shop" onClick={() => setCartOpen(false)} className="btn btn-primary mt-5">
                    Browse the shop
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                        className="flex gap-3 rounded-2xl border border-mist bg-white p-2.5"
                      >
                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl">
                          <CoverArt product={{ ...item, category: "", art_seed: item.cover?.seed ?? 1, file_format: item.format ?? "PDF" }} size="thumb" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/shop/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="line-clamp-2 text-sm font-semibold leading-snug text-navy hover:text-royal"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                            <Download size={11} /> Instant delivery
                          </p>
                          <p className="mt-1 text-sm font-bold text-royal">{money(item.price_cents, currencySymbol)}</p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="self-start rounded-full p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <footer className="border-t border-mist px-5 py-4">
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-display text-xl font-extrabold text-navy">
                    {money(cartSubtotal, currencySymbol)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Digital products — no shipping, delivered the second payment clears.
                </p>
                <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-primary mt-3 w-full">
                  Checkout <ArrowRight size={16} />
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="mt-2 block text-center text-xs font-semibold text-royal hover:underline"
                >
                  View full cart
                </Link>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function DropEmpty() {
  return (
    <svg viewBox="0 0 120 120" width={104} height={104} aria-hidden>
      <defs>
        <linearGradient id="emptyDrop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx="60"
          cy="96"
          rx={18 + i * 12}
          ry={4 + i * 2.6}
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="1.4"
          opacity={0.9 - i * 0.25}
        />
      ))}
      <path
        d="M60 14c-1.8 0-3.2 1.1-4.2 2.9C51.6 24.6 36 46 36 55.8 36 68 46.7 78 60 78s24-10 24-22.2c0-9.8-15.6-31.2-19.8-38.9C63.2 15.1 61.8 14 60 14Z"
        fill="url(#emptyDrop)"
      />
      <ellipse cx="51" cy="38" rx="5" ry="8" transform="rotate(-24 51 38)" fill="#fff" fillOpacity="0.75" />
    </svg>
  );
}
