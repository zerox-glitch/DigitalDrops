"use client";

import { useActionState, useState } from "react";
import { motion } from "framer-motion";
import { Check, Save, ShieldCheck } from "lucide-react";
import { saveStoreSettings, type ActionState } from "@/app/admin/actions";
import { Field, FormMessage, Panel, SubmitButton } from "@/components/admin/ui";

export function SettingsForm({
  settings,
  csrf,
  admin,
  env,
}: {
  settings: { storeName: string; currency: string; currencySymbol: string; supportEmail: string; taxPercent: number };
  csrf: string;
  admin: { email: string; name: string; role: string; totp_enabled: boolean };
  env: { database: boolean; stripe: boolean; webhook: boolean; email: boolean };
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveStoreSettings, null);
  const [symbol, setSymbol] = useState(settings.currencySymbol);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <form action={action} className="space-y-4">
        <input type="hidden" name="csrf" value={csrf} />
        <FormMessage state={state} />
        <Panel title="Store settings" description="Currency and tax apply to every new order">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Store name" name="storeName" defaultValue={settings.storeName} className="sm:col-span-2" />
            <Field label="Currency code" name="currency" defaultValue={settings.currency} placeholder="USD" />
            <Field
              label="Currency symbol"
              name="currencySymbol"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="$"
            />
            <Field label="Tax percent" name="taxPercent" type="number" min="0" max="30" step="0.01" defaultValue={settings.taxPercent} />
            <Field label="Support email" name="supportEmail" type="email" defaultValue={settings.supportEmail} />
          </div>
          <p className="mt-3 rounded-lg bg-mist/60 p-2.5 text-[10.5px] leading-relaxed text-slate-500">
            Preview: prices will read <strong className="text-navy">{symbol}24.00</strong>. Tax is added at checkout and
            shown to the buyer before payment.
          </p>
          <div className="mt-4 flex justify-end">
            <SubmitButton pending={pending}>
              <Save size={14} /> Save settings
            </SubmitButton>
          </div>
        </Panel>
      </form>

      <div className="space-y-4">
        <Panel title="Account & security">
          <dl className="space-y-2.5 text-[12.5px]">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-semibold text-navy">{admin.email}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Role</dt>
              <dd className="font-semibold capitalize text-navy">{admin.role}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Two-factor authentication</dt>
              <dd className="flex items-center gap-1.5 font-semibold text-emerald-600">
                <Check size={12} /> TOTP enabled
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Session policy</dt>
              <dd className="text-slate-600">30 min idle timeout</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Failed-login lockout</dt>
              <dd className="text-slate-600">5 attempts · 15 min</dd>
            </div>
          </dl>
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-mist/60 p-2.5 text-[10.5px] leading-relaxed text-slate-500">
            <ShieldCheck size={12} className="mt-0.5 shrink-0 text-royal" />
            Passwords are hashed with bcrypt. Secrets live only in environment variables, never in the database or code.
          </p>
        </Panel>

        <Panel title="Environment status" description="Read-only — configure these in your hosting dashboard">
          <ul className="space-y-2 text-[12px]">
            {[
              { label: "Database (DATABASE_URL)", ok: env.database },
              { label: "Stripe secret key", ok: env.stripe },
              { label: "Stripe webhook secret", ok: env.webhook },
              { label: "Resend API key (email)", ok: env.email },
            ].map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-3">
                <span className="text-slate-600">{item.label}</span>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    item.ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {item.ok ? "configured" : "not set"}
                </motion.span>
              </li>
            ))}
          </ul>
          {!env.database && (
            <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-[10.5px] leading-relaxed text-amber-700">
              No DATABASE_URL — the app is using the local PGlite database. On Vercel you must add a Neon (or other
              Postgres) connection string or data will not persist.
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}
