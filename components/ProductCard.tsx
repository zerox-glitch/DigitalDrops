"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Heart, Star } from "lucide-react";
import { useState } from "react";
import { CoverArt } from "./CoverArt";
import { useShop } from "./providers";
import { money } from "@/lib/money";
import type { Product } from "@/lib/store";

const badgeStyle: Record<string, string> = {
  Bestseller: "bg-royal text-white",
  New: "bg-aqua text-navy",
  "50% Off": "bg-sky text-navy",
  Sale: "bg-sky text-navy",
};

export function ProductCard({
  product,
  index = 0,
  currencySymbol = "$",
}: {
  product: Product;
  index?: number;
  currencySymbol?: string;
}) {
  const { addToCart, toggleWishlist, isWishlisted, wishlist } = useShop();
  const [added, setAdded] = useState(false);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({ x: 50, y: 50, active: false });
  const reduced = useReducedMotion();
  const saved = isWishlisted(product.id);
  void wishlist;

  const onSale = product.compare_at_cents > product.price_cents;

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.4), ease: [0.2, 0.8, 0.2, 1] }}
      onMouseMove={(e) => {
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        setSpot({ x: e.clientX - r.left, y: e.clientY - r.top, active: true });
      }}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="group relative flex flex-col overflow-hidden rounded-[22px] border border-mist/90 bg-white shadow-[0_12px_32px_-24px_rgba(6,24,46,0.35)] card-hover"
    >
      {/* Interactive liquid-light cursor spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, rgba(56, 189, 248, 0.14), transparent 70%)`,
        }}
      />
      <Link href={`/shop/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.06]">
          <CoverArt product={product} />
        </div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm ${
                badgeStyle[product.badge] ?? "bg-royal text-white"
              }`}
            >
              {product.badge}
            </span>
          )}
          {onSale && !product.badge && (
            <span className="rounded-full bg-sky px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-navy">
              Sale
            </span>
          )}
        </div>
      </Link>

      <button
        aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
        aria-pressed={saved}
        onClick={() => toggleWishlist(product.id)}
        className={`absolute right-3 top-3 grid size-9 place-items-center rounded-full border backdrop-blur transition ${
          saved
            ? "border-rose-200 bg-white text-rose-500"
            : "border-white/40 bg-white/70 text-navy hover:bg-white hover:text-rose-500"
        }`}
      >
        <Heart size={16} fill={saved ? "currentColor" : "none"} />
      </button>

      <div className="flex flex-1 flex-col p-2.5 sm:p-5">
        <div className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-royal/70 sm:text-[11px] sm:tracking-[0.14em]">
          {product.category_name ?? product.category}
        </div>
        <h3 className="mt-1 line-clamp-2 font-display text-[13px] font-bold leading-snug text-navy sm:mt-1.5 sm:text-[1.05rem]">
          <Link href={`/shop/${product.slug}`} className="link-underline">
            {product.title}
          </Link>
        </h3>
        <p className="mt-0.5 hidden line-clamp-2 text-[13px] leading-relaxed text-slate-500 sm:mt-1 sm:block">{product.subtitle}</p>

        <div className="mt-1.5 flex items-center gap-1 sm:mt-3 sm:gap-1.5">
          <Stars rating={Number(product.rating)} size={11} />
          <span className="text-[10px] text-slate-400 sm:text-[11px]">
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:pt-4">
          <div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="font-display text-sm font-extrabold text-navy sm:text-lg">
                {money(product.price_cents, currencySymbol)}
              </span>
              {onSale && (
                <span className="text-[10px] text-slate-400 line-through sm:text-xs">
                  {money(product.compare_at_cents, currencySymbol)}
                </span>
              )}
            </div>
            <span className="hidden text-[10px] font-medium uppercase tracking-wider text-aqua sm:inline">Instant download</span>
          </div>

          <button
            onClick={() => {
              addToCart({
                id: product.id,
                slug: product.slug,
                title: product.title,
                price_cents: product.price_cents,
                cover: product.cover,
                format: product.file_format,
              });
              setAdded(true);
              setTimeout(() => setAdded(false), 1800);
            }}
            className={`btn btn-primary w-full !px-2.5 !py-1.5 !text-[11px] sm:w-auto sm:!px-3.5 sm:!py-2 sm:!text-xs ${added ? "cart-added" : ""}`}
            aria-label={`Add ${product.title} to cart`}
          >
            {added ? (
              <>
                <Check size={13} /> Added
              </>
            ) : (
              "Add to Cart"
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(rating) ? "text-amber-400" : "text-slate-200"}
          fill={i <= Math.round(rating) ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}
