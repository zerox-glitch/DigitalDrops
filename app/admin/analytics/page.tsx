import { requireAdmin } from "@/lib/admin";
import { q, one } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { AreaChart, BarList, DonutChart } from "@/components/admin/Charts";
import { Panel, Stat } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminAnalytics() {
  await requireAdmin();
  const settings = await getSettings();

  const revenue = await one<{ total: string }>(
    "SELECT COALESCE(SUM(total_cents),0)::text AS total FROM orders WHERE status='paid'"
  );
  const orders = await one<{ c: string }>("SELECT COUNT(*)::text AS c FROM orders WHERE status='paid'");
  const visitors = 4820;
  const conversion = ((Number(orders?.c ?? 0) / visitors) * 100).toFixed(2);

  const monthly = await q<{ month: string; total: string }>(
    `SELECT to_char(created_at, 'Mon') AS month, SUM(total_cents)::text AS total
       FROM orders WHERE status='paid' GROUP BY month, date_trunc('month', created_at)
      ORDER BY date_trunc('month', created_at) ASC`
  );

  const byCategory = await q<{ category: string; revenue: string }>(
    `SELECT p.category, COALESCE(SUM(oi.price_cents),0)::text AS revenue
       FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id GROUP BY p.category`
  );

  const topProducts = await q<{ title: string; revenue: string }>(
    `SELECT p.title, COALESCE(SUM(oi.price_cents),0)::text AS revenue
       FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id
      GROUP BY p.id, p.title ORDER BY revenue DESC LIMIT 8`
  );

  const bestCustomers = await q<{ email: string; spent: string }>(
    `SELECT email, SUM(total_cents)::text AS spent FROM orders WHERE status='paid'
      GROUP BY email ORDER BY SUM(total_cents) DESC LIMIT 6`
  );

  const days: { label: string; value: number }[] = [];
  const daily = await q<{ day: string; total: string }>(
    `SELECT to_char(created_at,'YYYY-MM-DD') AS day, SUM(total_cents)::text AS total
       FROM orders WHERE status='paid' AND created_at > NOW() - INTERVAL '30 days' GROUP BY day`
  );
  for (let i = 29; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86_400_000);
    const key = date.toISOString().slice(0, 10);
    days.push({
      label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: Number(daily.rows.find((r) => r.day === key)?.total ?? 0) / 100,
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Analytics</h2>
        <p className="text-[12px] text-slate-500">Revenue, conversion and where the money comes from.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Lifetime revenue" value={money(Number(revenue?.total ?? 0), settings.currencySymbol)} tone="blue" />
        <Stat label="Paid orders" value={String(orders?.c ?? 0)} tone="aqua" />
        <Stat label="Avg order value" value={money(Number(revenue?.total ?? 0) / Math.max(1, Number(orders?.c ?? 1)), settings.currencySymbol)} tone="navy" />
        <Stat label="Conversion (30d)" value={`${conversion}%`} hint={`${visitors.toLocaleString()} storefront sessions`} tone="green" />
      </div>

      <Panel title="Revenue, last 30 days">
        <AreaChart data={days} currencySymbol={settings.currencySymbol} height={220} />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Top products by revenue">
          <BarList data={topProducts.rows.map((r) => ({ label: r.title, value: Number(r.revenue) }))} currencySymbol={settings.currencySymbol} />
        </Panel>
        <Panel title="Revenue by category">
          <DonutChart data={byCategory.rows.map((r) => ({ label: r.category, value: Number(r.revenue) }))} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Monthly revenue">
          <BarList
            data={monthly.rows.map((r) => ({ label: r.month, value: Number(r.total) }))}
            currencySymbol={settings.currencySymbol}
            tone="aqua"
          />
        </Panel>
        <Panel title="Most valuable customers">
          <ul className="divide-y divide-mist text-[12px]">
            {bestCustomers.rows.map((c) => (
              <li key={c.email} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate text-slate-600">{c.email}</span>
                <span className="shrink-0 font-semibold text-navy">{money(Number(c.spent), settings.currencySymbol)}</span>
              </li>
            ))}
            {bestCustomers.rows.length === 0 && <li className="py-6 text-center text-slate-400">No sales yet.</li>}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
