"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Heart, Loader2, ShoppingBag, Zap } from "lucide-react";
import { useShop } from "@/components/providers";
import type { Product } from "@/lib/store";

export function ProductPurchase({
  product,
  loggedIn,
}: {
  product: Product;
  loggedIn: boolean;
}) {
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useShop();
  const [added, setAdded] = useState(false);
  const [buying, setBuying] = useState(false);
  const router = useRouter();
  const saved = isWishlisted(product.id);

  const cartItem = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    price_cents: product.price_cents,
    cover: product.cover,
    format: product.file_format,
  };

  async function saveWish() {
    toggleWishlist(product.id);
    if (loggedIn) {
      try {
        await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id, active: !saved }),
        });
      } catch {
        /* local wishlist still works */
      }
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          onClick={() => {
            addToCart(cartItem);
            setAdded(true);
            setCartOpen(true);
          }}
          className={`btn btn-primary flex-1 !py-3.5 ${added ? "cart-added" : ""}`}
        >
          {added ? <Check size={17} /> : <ShoppingBag size={17} />}
          {added ? "Added to cart" : "Add to cart"}
        </button>
        <button
          onClick={() => {
            setBuying(true);
            addToCart(cartItem);
            router.push("/checkout");
          }}
          disabled={buying}
          className="btn btn-ghost flex-1 !py-3.5"
        >
          {buying ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
          Buy now
        </button>
        <button
          onClick={saveWish}
          aria-pressed={saved}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className={`btn grid size-[52px] shrink-0 place-items-center !p-0 ${
            saved ? "border border-rose-200 bg-rose-50 text-rose-500" : "btn-ghost"
          }`}
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <p className="flex items-center justify-center gap-2 text-[11.5px] text-slate-500">
        <Zap size={12} className="text-aqua" />
        Instant download · lifetime access · secure checkout
      </p>
    </div>
  );
}
