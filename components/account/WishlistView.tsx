"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useShop } from "@/components/providers";
import type { Product } from "@/lib/store";

export function WishlistView({
  products,
  currencySymbol,
  loggedIn,
}: {
  products: Product[];
  currencySymbol: string;
  loggedIn: boolean;
}) {
  const { wishlist } = useShop();
  const [guestProducts, setGuestProducts] = useState<Product[]>([]);

  // Guests keep their wishlist in localStorage, so resolve those ids client-side.
  useEffect(() => {
    if (loggedIn || wishlist.length === 0) {
      setGuestProducts([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/products?ids=${wishlist.join(",")}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setGuestProducts(data.products ?? []);
      })
      .catch(() => setGuestProducts([]));
    return () => {
      cancelled = true;
    };
  }, [loggedIn, wishlist]);

  const shown = loggedIn ? products : guestProducts;

  if (shown.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-mist bg-mist/20 py-16 text-center">
        <Heart className="mx-auto text-rose-300" size={34} />
        <h2 className="mt-4 font-display text-xl font-bold text-navy">
          {loggedIn ? "Nothing saved yet" : wishlist.length ? "Saved on this device" : "Nothing saved yet"}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
          {loggedIn
            ? "Tap the heart on any product to keep it here for later."
            : "Tap the heart on a product and it will appear here. Sign in to keep it across devices."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/shop" className="btn btn-primary !py-2.5 !text-sm">
            Browse the shop
          </Link>
          {!loggedIn && (
            <Link href="/account/login" className="btn btn-ghost !py-2.5 !text-sm">
              Sign in
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((product, i) => (
        <ProductCard key={product.id} product={product} index={i} currencySymbol={currencySymbol} />
      ))}
    </div>
  );
}
