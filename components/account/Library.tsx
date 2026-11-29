"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Download, LogOut, PackageOpen, Receipt, Settings, User as UserIcon, Heart } from "lucide-react";
import { CoverArt } from "@/components/CoverArt";
import { useShop } from "@/components/providers";
import { money } from "@/lib/money";

type LibraryItem = {
  productId: string;
  title: string;
  slug: string;
  token: string;
  orderNumber: string;
  date: string;
  price: number;
  cover: any;
  format: string;
};

type Order = {
  id: string;
  number: string;
  total_cents: number;
  created_at: string;
  items: { title: string; price_cents: number }[];
};

export function AccountDashboard({
  user,
  library,
  orders,
  currencySymbol,
}: {
  user: { name: string; email: string };
  library: LibraryItem[];
  orders: Order[];
  currencySymbol: string;
}) {
  const router = useRouter();
  const { toast } = useShop();
  const [tab, setTab] = useState<"library" | "orders" | "profile">("library");
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    toast({ title: "Signed out", tone: "info" });
    router.push("/");
    router.refresh();
  }

  const totalSpent = orders.reduce((s, o) => s + o.total_cents, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="h-fit rounded-2xl border border-mist bg-white p-4 lg:sticky lg:top-24">
        <div className="flex items-center gap-3 border-b border-mist pb-4">
          <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-royal to-sky font-display text-base font-bold text-white">
            {(user.name || user.email).slice(0, 1).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-navy">{user.name || "Friend"}</span>
            <span className="block truncate text-[11px] text-slate-400">{user.email}</span>
          </span>
        </div>
        <nav className="mt-3 space-y-1">
          {[
            { id: "library", label: "My library", icon: Download, count: library.length },
            { id: "orders", label: "Order history", icon: Receipt, count: orders.length },
            { id: "profile", label: "Profile", icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              aria-current={tab === item.id}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                tab === item.id ? "bg-mist text-royal" : "text-slate-600 hover:bg-mist/60"
              }`}
            >
              <item.icon size={15} />
              {item.label}
              {item.count !== undefined && (
                <span className="ml-auto rounded-full bg-white px-1.5 text-[10px] font-bold text-royal">{item.count}</span>
              )}
            </button>
          ))}
          <Link
            href="/account/wishlist"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-600 transition hover:bg-mist/60"
          >
            <Heart size={15} /> Wishlist
          </Link>
        </nav>
        <button
          onClick={signOut}
          disabled={signingOut}
          className="mt-3 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-rose-500 transition hover:bg-rose-50"
        >
          <LogOut size={15} /> Sign out
        </button>
      </aside>

      <div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Products owned", value: String(library.length) },
            { label: "Orders placed", value: String(orders.length) },
            { label: "Lifetime spend", value: money(totalSpent, currencySymbol) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-mist bg-white p-4">
              <p className="font-display text-xl font-extrabold text-navy">{stat.value}</p>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {tab === "library" && (
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
            <h2 className="font-display text-xl font-bold text-navy">My library</h2>
            <p className="mt-1 text-sm text-slate-500">
              Everything you own, permanently. Links refresh every time you download.
            </p>
            {library.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-mist bg-mist/20 p-10 text-center">
                <PackageOpen className="mx-auto text-sky" size={30} />
                <p className="mt-3 font-display text-lg font-bold text-navy">Your library is empty</p>
                <p className="mt-1 text-sm text-slate-500">Products you buy appear here instantly.</p>
                <Link href="/shop" className="btn btn-primary mt-4 !py-2.5 !text-sm">
                  Find your first drop
                </Link>
              </div>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {library.map((item, i) => (
                  <motion.li
                    key={item.token}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex gap-3 rounded-2xl border border-mist bg-white p-3"
                  >
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                      <CoverArt
                        product={{
                          title: item.title,
                          category: "",
                          cover: item.cover,
                          art_seed: item.cover?.seed ?? 1,
                          file_format: item.format,
                        }}
                        size="thumb"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link href={`/shop/${item.slug}`} className="line-clamp-2 text-[13px] font-semibold text-navy hover:text-royal">
                        {item.title}
                      </Link>
                      <span className="mt-0.5 text-[10.5px] text-slate-400">
                        {item.orderNumber} · {new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                      <a href={`/api/download/${item.token}`} download className="btn btn-primary mt-auto !px-3 !py-1.5 !text-[11px]">
                        <Download size={12} /> Download
                      </a>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.section>
        )}

        {tab === "orders" && (
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
            <h2 className="font-display text-xl font-bold text-navy">Order history</h2>
            {orders.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-mist bg-mist/20 p-8 text-center text-sm text-slate-500">
                No orders yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {orders.map((order) => (
                  <li key={order.id} className="rounded-2xl border border-mist bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold text-navy">
                        <Receipt size={14} className="text-royal" /> {order.number}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(order.created_at).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 border-t border-mist pt-2 text-[12.5px] text-slate-600">
                      {order.items.map((item, i) => (
                        <li key={i} className="flex justify-between">
                          <span className="truncate pr-3">{item.title}</span>
                          <span>{money(item.price_cents, currencySymbol)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex justify-between border-t border-mist pt-2 text-sm font-bold text-navy">
                      <span>Total</span>
                      <span>{money(order.total_cents, currencySymbol)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </motion.section>
        )}

        {tab === "profile" && (
          <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
            <h2 className="font-display text-xl font-bold text-navy">Profile</h2>
            <div className="mt-3 rounded-2xl border border-mist bg-white p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Name</span>
                  <input defaultValue={user.name} className="field" readOnly />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Email</span>
                  <input defaultValue={user.email} className="field" readOnly />
                </label>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
                <UserIcon size={12} /> Need to change these? Message us from the contact page and we&apos;ll update them.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/contact" className="btn btn-ghost !py-2.5 !text-xs">
                  Contact support
                </Link>
                <Link href="/account/wishlist" className="btn btn-ghost !py-2.5 !text-xs">
                  View wishlist
                </Link>
              </div>
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
