import Link from "next/link";
import { requireAdmin, csrfToken } from "@/lib/admin";
import { q } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { refundOrder, resendDownloadEmail } from "@/app/admin/actions";
import { Badge, Panel } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireAdmin();
  const { q: search = "", status = "all" } = await searchParams;
  const [settings, csrf] = await Promise.all([getSettings(), csrfToken()]);

  const where: string[] = [];
  const params: any[] = [];
  if (search) {
    where.push("(o.number ILIKE ? OR o.email ILIKE ? OR o.name ILIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (status !== "all") {
    where.push("o.status = ?");
    params.push(status);
  }

  const orders = await q<any>(
    `SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id)::text AS item_count
       FROM orders o ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY o.created_at DESC LIMIT 100`,
    params
  );

  const items = await q<any>(`SELECT order_id, title FROM order_items`);
  const itemsByOrder = new Map<string, string[]>();
  for (const item of items.rows) {
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push(item.title);
    itemsByOrder.set(item.order_id, list);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Orders</h2>
        <p className="text-[12px] text-slate-500">Search by number, name or email. Refunds call Stripe when keys are set.</p>
      </div>

      <Panel>
        <form className="mb-4 flex flex-wrap items-end gap-2">
          <label className="min-w-[200px] flex-1">
            <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">Search</span>
            <input name="q" defaultValue={search} placeholder="DD-XXXXX or email" className="field !py-2 !text-[12.5px]" />
          </label>
          <label>
            <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">Status</span>
            <select name="status" defaultValue={status} className="field !py-2 !text-[12.5px]">
              <option value="all">All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
          <button className="btn btn-primary !py-2 !text-[12px]">Filter</button>
          {(search || status !== "all") && (
            <Link href="/admin/orders" className="text-[11.5px] font-semibold text-slate-500 hover:text-navy">
              Clear
            </Link>
          )}
        </form>

        <div className="space-y-2">
          {orders.rows.map((order) => (
            <details key={order.id} className="group rounded-xl border border-mist p-3 open:bg-mist/20">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                <span className="font-mono text-[11.5px] font-semibold text-navy">{order.number}</span>
                <Badge tone={order.status === "paid" ? "green" : order.status === "refunded" ? "rose" : "amber"}>
                  {order.status}
                </Badge>
                <span className="min-w-0 flex-1 truncate text-[12px] text-slate-600">{order.email}</span>
                <span className="text-[10.5px] text-slate-400">
                  {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
                <span className="text-[13px] font-bold text-navy">{money(order.total_cents, settings.currencySymbol)}</span>
              </summary>
              <div className="mt-3 grid gap-3 border-t border-mist pt-3 text-[12px] sm:grid-cols-2">
                <div>
                  <p className="text-[10.5px] uppercase tracking-wide text-slate-400">Items</p>
                  <ul className="mt-1 space-y-1 text-slate-600">
                    {(itemsByOrder.get(order.id) ?? []).map((title, i) => (
                      <li key={i}>· {title}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1">
                  <p className="text-[10.5px] uppercase tracking-wide text-slate-400">Breakdown</p>
                  <p className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>{money(order.subtotal_cents, settings.currencySymbol)}</span>
                  </p>
                  {order.discount_cents > 0 && (
                    <p className="flex justify-between text-emerald-600">
                      <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ""}</span>
                      <span>−{money(order.discount_cents, settings.currencySymbol)}</span>
                    </p>
                  )}
                  <p className="flex justify-between font-semibold text-navy">
                    <span>Total</span>
                    <span>{money(order.total_cents, settings.currencySymbol)}</span>
                  </p>
                  <p className="text-[10.5px] text-slate-400">Payment ref: {order.payment_ref || "—"}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <form action={resendDownloadEmail}>
                  <input type="hidden" name="csrf" value={csrf} />
                  <input type="hidden" name="id" value={order.id} />
                  <button className="rounded-lg border border-mist px-3 py-1.5 text-[11px] font-semibold text-royal transition hover:border-royal">
                    Resend download email
                  </button>
                </form>
                {order.status === "paid" && (
                  <form action={refundOrder}>
                    <input type="hidden" name="csrf" value={csrf} />
                    <input type="hidden" name="id" value={order.id} />
                    <button className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-100">
                      Refund order
                    </button>
                  </form>
                )}
              </div>
            </details>
          ))}
          {orders.rows.length === 0 && (
            <p className="py-8 text-center text-[12px] text-slate-400">No orders match that filter.</p>
          )}
        </div>
      </Panel>
    </div>
  );
}
