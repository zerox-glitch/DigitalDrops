import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Download, Mail, Sparkles } from "lucide-react";
import { q, one } from "@/lib/db";
import { createDownloadToken } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { SuccessConfetti } from "@/components/checkout/SuccessConfetti";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false },
};

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderId } = await searchParams;
  const [settings] = await Promise.all([getSettings()]);

  const order = orderId
    ? await one<any>("SELECT * FROM orders WHERE id = ? AND status = 'paid'", [orderId])
    : null;

  const items = order
    ? (
        await q<any>(
          `SELECT oi.title, oi.price_cents, oi.product_id, p.slug, p.cover, p.art_seed, p.category, p.file_format
             FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id = ?`,
          [order.id]
        )
      ).rows
    : [];

  const downloads: { title: string; slug: string; token: string; price: number }[] = [];
  for (const item of items) {
    const token = await createDownloadToken(order.id, item.product_id, 24 * 30);
    downloads.push({ title: item.title, slug: item.slug ?? "", token, price: item.price_cents });
  }

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-gradient-to-b from-navy to-ocean pb-20 pt-16 text-white">
      <SuccessConfetti />
      <div className="container-drops relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-bright to-aqua shadow-[0_0_60px_-10px_rgba(34,211,238,.8)]">
            <CheckCircle2 size={30} />
          </span>
          <h1 className="mt-5 font-display text-[clamp(1.9rem,4.2vw,3rem)] font-extrabold">Your drops are ready</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {order
              ? `Order ${order.number} is paid. Download your files below — the same links were emailed to ${order.email} and live in your library forever.`
              : "Thanks for your order. If you came here without an order reference, check your email for the download links."}
          </p>
        </div>

        {order && (
          <div className="mx-auto mt-10 max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <Mail size={13} className="text-aqua" /> Order sent to {order.email}
              </span>
              <span className="font-mono text-[11px] text-slate-400">{order.number}</span>
            </div>
            <ul className="divide-y divide-white/10">
              {downloads.map((item) => (
                <li key={item.token} className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-bright to-sky">
                    <Sparkles size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.title}</span>
                    <span className="text-[11px] text-slate-400">{money(item.price, settings.currencySymbol)}</span>
                  </span>
                  <a
                    href={`/api/download/${item.token}`}
                    className="btn btn-primary !px-4 !py-2 !text-xs"
                    download
                  >
                    <Download size={13} /> Download
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3">
              <span className="text-xs text-slate-400">Total paid</span>
              <span className="font-display text-lg font-extrabold">
                {money(order.total_cents, settings.currencySymbol)}
              </span>
            </div>
          </div>
        )}

        <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-3 text-sm">
          <Link href="/account" className="btn btn-primary">
            Open my library
          </Link>
          <Link href="/shop" className="btn btn-ghost-light">
            Keep browsing
          </Link>
        </div>

        <p className="mx-auto mt-6 max-w-md text-center text-[11px] leading-relaxed text-slate-400">
          Download links stay valid for 30 days. After that, sign in and every file you own is one click away in your
          library — no emails to hunt for.
        </p>
      </div>
    </div>
  );
}
