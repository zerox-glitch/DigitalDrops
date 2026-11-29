import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { q } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { Panel } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminCustomers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const { q: search = "" } = await searchParams;
  const settings = await getSettings();

  const customers = await q<any>(
    `SELECT u.id, u.email, u.name, u.created_at,
            (SELECT COUNT(*) FROM orders o WHERE lower(o.email) = lower(u.email) AND o.status = 'paid')::text AS orders,
            (SELECT COALESCE(SUM(o.total_cents),0) FROM orders o WHERE lower(o.email) = lower(u.email) AND o.status = 'paid')::text AS spent
       FROM users u
       ${search ? "WHERE u.email ILIKE ? OR u.name ILIKE ?" : ""}
      ORDER BY u.created_at DESC LIMIT 100`,
    search ? [`%${search}%`, `%${search}%`] : []
  );

  const guests = await q<any>(
    `SELECT email, COUNT(*)::text AS orders, COALESCE(SUM(total_cents),0)::text AS spent, MAX(created_at) AS last
       FROM orders WHERE status = 'paid' AND user_id IS NULL
       GROUP BY email ORDER BY MAX(created_at) DESC LIMIT 40`
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Customers</h2>
        <p className="text-[12px] text-slate-500">Accounts plus guest checkouts, with lifetime value.</p>
      </div>

      <Panel
        action={
          <form className="flex gap-2">
            <input name="q" defaultValue={search} placeholder="Search name or email" className="field !py-1.5 !text-[12px]" />
            <button className="btn btn-ghost !px-3 !py-1.5 !text-[11.5px]">Search</button>
          </form>
        }
        title="Registered accounts"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-mist text-[10.5px] uppercase tracking-wide text-slate-400">
                <th className="pb-2">Customer</th>
                <th className="pb-2">Joined</th>
                <th className="pb-2">Orders</th>
                <th className="pb-2 text-right">Lifetime value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {customers.rows.map((customer) => (
                <tr key={customer.id}>
                  <td className="py-2.5">
                    <p className="font-semibold text-navy">{customer.name || "—"}</p>
                    <p className="text-[10.5px] text-slate-400">{customer.email}</p>
                  </td>
                  <td className="py-2.5 text-slate-500">
                    {new Date(customer.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="py-2.5 text-slate-600">{customer.orders}</td>
                  <td className="py-2.5 text-right font-semibold text-navy">
                    {money(Number(customer.spent), settings.currencySymbol)}
                  </td>
                </tr>
              ))}
              {customers.rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    No registered customers yet. Guests can buy without an account.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Guest checkouts" description="People who bought without creating an account">
        <ul className="divide-y divide-mist text-[12.5px]">
          {guests.rows.map((guest) => (
            <li key={guest.email} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span className="min-w-0">
                <span className="block truncate font-medium text-navy">{guest.email}</span>
                <span className="text-[10.5px] text-slate-400">
                  Last order {new Date(guest.last).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500">{guest.orders} orders</span>
                <span className="font-semibold text-navy">{money(Number(guest.spent), settings.currencySymbol)}</span>
                <Link href={`/admin/orders?q=${encodeURIComponent(guest.email)}`} className="text-[11px] font-semibold text-royal hover:underline">
                  View
                </Link>
              </span>
            </li>
          ))}
          {guests.rows.length === 0 && <li className="py-6 text-center text-slate-400">No guest orders yet.</li>}
        </ul>
      </Panel>
    </div>
  );
}
