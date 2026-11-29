import { requireOwner, csrfToken } from "@/lib/admin";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { q } from "@/lib/db";
import { Panel } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminSettings() {
  const admin = await requireOwner();
  const [settings, csrf, logs] = await Promise.all([
    getSettings(),
    csrfToken(),
    q<any>("SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 25"),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Settings</h2>
        <p className="text-[12px] text-slate-500">Owner-only. Store identity, currency, and the security posture.</p>
      </div>

      <SettingsForm
        settings={{
          storeName: settings.storeName,
          currency: settings.currency,
          currencySymbol: settings.currencySymbol,
          supportEmail: settings.supportEmail,
          taxPercent: settings.taxPercent,
        }}
        csrf={csrf}
        admin={{ email: admin.email, name: admin.name, role: admin.role, totp_enabled: admin.totp_enabled }}
        env={{
          database: Boolean(process.env.DATABASE_URL),
          stripe: Boolean(process.env.STRIPE_SECRET_KEY),
          webhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
          email: Boolean(process.env.RESEND_API_KEY),
        }}
      />

      <Panel title="Audit log" description="Every admin login, product change, refund and settings update">
        <ul className="divide-y divide-mist text-[11.5px]">
          {logs.rows.map((log) => (
            <li key={log.id} className="flex flex-wrap items-center gap-2 py-2">
              <span className="font-mono text-[10.5px] text-slate-400">
                {new Date(log.created_at).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="rounded bg-mist px-1.5 py-0.5 font-semibold text-royal">{log.action}</span>
              <span className="text-slate-600">{log.detail}</span>
              <span className="ml-auto text-[10.5px] text-slate-400">{log.actor_email}</span>
            </li>
          ))}
          {logs.rows.length === 0 && <li className="py-6 text-center text-slate-400">No activity logged yet.</li>}
        </ul>
      </Panel>
    </div>
  );
}
