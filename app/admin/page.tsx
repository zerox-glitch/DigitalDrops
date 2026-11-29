import Link from "next/link";
import { ArrowUpRight, Boxes, Inbox, TrendingUp, Users } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { q, one } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { AreaChart, BarList, DonutChart } from "@/components/admin/Charts";
import { Badge, Panel, Stat } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const admin = await requireAdmin();
  const settings = await getSettings();

  const [revenue, ordersCount, customersCount, productCount, avgOrder] = await Promise.all([
    one<{ total: string }>("SELECT COALESCE(SUM(total_cents),0)::text AS total FROM orders WHERE status = 'paid'"),
    one<{ c: string }>("SELECT COUNT(*)::text AS c FROM orders WHERE status = 'paid'"),
    one<{ c: string }>("SELECT COUNT(*)::text AS c FROM users"),
    one<{ c: string }>("SELECT COUNT(*)::text AS c FROM products"),
    one<{ avg: string }>("SELECT COALESCE(AVG(total_cents),0)::text AS avg FROM orders WHERE status = 'paid'"),
  ]);

  const daily = await q<{ day: string; total: string }>(
    `SELECT to_char(created_at, 'YYYY-MM-DD') AS day, SUM(total_cents)::text AS total
       FROM orders WHERE status = 'paid' AND created_at > NOW() - INTERVAL '14 days'
      GROUP BY day ORDER BY day ASC`
  );

  const days: { label: string; value: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86_400_000);
    const key = date.toISOString().slice(0, 10);
    const found = daily.rows.find((r) => r.day === key);
    days.push({
      label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: Number(found?.total ?? 0) / 100,
    });
  }

  const topProducts = await q<{ title: string; revenue: string }>(
    `SELECT p.title, COALESCE(SUM(oi.price_cents),0)::text AS revenue
       FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id
      GROUP BY p.id, p.title ORDER BY revenue DESC LIMIT 6`
  );

  const byCategory = await q<{ category: string; revenue: string }>(
    `SELECT p.category, COALESCE(SUM(oi.price_cents),0)::text AS revenue
       FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id
      GROUP BY p.category ORDER BY revenue DESC`
  );

  const recentOrders = await q<any>(
    "SELECT * FROM orders ORDER BY created_at DESC LIMIT 6"
  );

  const today = await one<{ total: string }>(
    "SELECT COALESCE(SUM(total_cents),0)::text AS total FROM orders WHERE status='paid' AND created_at > CURRENT_DATE"
  );
  const week = await one<{ total: string }>(
    "SELECT COALESCE(SUM(total_cents),0)::text AS total FROM orders WHERE status='paid' AND created_at > NOW() - INTERVAL '7 days'"
  );
  const month = await one<{ total: string }>(
    "SELECT COALESCE(SUM(total_cents),0)::text AS total FROM orders WHERE status='paid' AND created_at > NOW() - INTERVAL '30 days'"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-navy">
            Good to see you{admin.name ? `, ${admin.name.split(" ")[0]}` : ""}
          </h2>
          <p className="text-[12.5px] text-slate-500">Here&apos;s how the store is doing today.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary !py-2.5 !text-[12.5px]">
          <Boxes size={14} /> New product
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue today" value={money(Number(today?.total ?? 0), settings.currencySymbol)} hint="Paid orders only" tone="blue" />
        <Stat label="Last 7 days" value={money(Number(week?.total ?? 0), settings.currencySymbol)} tone="aqua" />
        <Stat label="Last 30 days" value={money(Number(month?.total ?? 0), settings.currencySymbol)} tone="navy" />
        <Stat
          label="Lifetime revenue"
          value={money(Number(revenue?.total ?? 0), settings.currencySymbol)}
          hint={`${ordersCount?.c ?? 0} orders · avg ${money(Number(avgOrder?.avg ?? 0), settings.currencySymbol)}`}
          tone="green"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Revenue, last 14 days" description="Paid orders only, in your store currency">
          <AreaChart data={days} currencySymbol={settings.currencySymbol} />
        </Panel>
        <div className="space-y-4">
          <Panel title="Quick numbers">
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Inbox, label: "Orders", value: ordersCount?.c ?? "0", href: "/admin/orders" },
                { icon: Users, label: "Customers", value: customersCount?.c ?? "0", href: "/admin/customers" },
                { icon: Boxes, label: "Products", value: productCount?.c ?? "0", href: "/admin/products" },
                { icon: TrendingUp, label: "Avg order", value: money(Number(avgOrder?.avg ?? 0), settings.currencySymbol), href: "/admin/analytics" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group rounded-xl border border-mist p-3 transition hover:border-sky hover:bg-mist/30"
                >
                  <item.icon size={14} className="text-royal" />
                  <p className="mt-1.5 font-display text-base font-extrabold text-navy">{item.value}</p>
                  <p className="text-[10.5px] uppercase tracking-wide text-slate-400">{item.label}</p>
                </Link>
              ))}
            </div>
          </Panel>
          <Panel title="Sales by category">
            <DonutChart
              data={byCategory.rows.map((r) => ({ label: r.category, value: Number(r.revenue) }))}
            />
          </Panel>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Bestsellers" description="By lifetime revenue">
          <BarList
            data={topProducts.rows.map((r) => ({ label: r.title, value: Number(r.revenue) }))}
            currencySymbol={settings.currencySymbol}
          />
        </Panel>

        <Panel
          title="Recent orders"
          action={
            <Link href="/admin/orders" className="flex items-center gap-1 text-[11.5px] font-semibold text-royal hover:underline">
              All orders <ArrowUpRight size={12} />
            </Link>
          }
        >
          <ul className="divide-y divide-mist">
            {recentOrders.rows.map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-navy">{order.number}</p>
                  <p className="truncate text-[10.5px] text-slate-400">{order.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge tone={order.status === "paid" ? "green" : order.status === "refunded" ? "rose" : "amber"}>
                    {order.status}
                  </Badge>
                  <span className="text-[12px] font-bold text-navy">
                    {money(order.total_cents, settings.currencySymbol)}
                  </span>
                </div>
              </li>
            ))}
            {recentOrders.rows.length === 0 && (
              <li className="py-6 text-center text-[12px] text-slate-400">
                No orders yet. Share your store link to get the first one.
              </li>
            )}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
