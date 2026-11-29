"use client";

import { useActionState, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, KeyRound, Loader2, Lock, ShieldCheck } from "lucide-react";
import { DropShape } from "@/components/WaterDrop";
import { loginAdmin, setupAdmin, type AuthState } from "@/app/admin/auth-actions";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAdmin, null);
  const [showSetupLink, setShowSetupLink] = useState(false);

  return (
    <AdminShell
      title="Admin sign in"
      subtitle="Two factors required. Sessions expire after 30 minutes of inactivity."
    >
      <form action={action} className="space-y-3">
        <Field label="Email" name="email" type="email" placeholder="owner@digitaldrops.store" autoComplete="username" />
        <Field label="Password" name="password" type="password" placeholder="••••••••••••" autoComplete="current-password" />
        <Field
          label="Authenticator code"
          name="code"
          placeholder="123456"
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
          hint="6 digits from your authenticator app"
        />
        {state?.error && <ErrorLine message={state.error} />}
        <button type="submit" disabled={pending} className="btn btn-primary w-full !py-3">
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />}
          Sign in securely
        </button>
      </form>
      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={12} /> Rate limited · lockout after 5 attempts
        </span>
        <button onClick={() => setShowSetupLink((v) => !v)} className="font-semibold text-royal hover:underline">
          First time?
        </button>
      </div>
      {showSetupLink && (
        <p className="mt-2 rounded-lg bg-mist/60 p-2.5 text-[11px] leading-relaxed text-slate-500">
          If no owner exists yet, open <code className="rounded bg-white px-1">/admin/setup</code> to create the first
          account with 2FA. That page disables itself afterwards.
        </p>
      )}
      <p className="mt-4 text-center text-[10.5px] text-slate-400">
        Admin area — not linked from the public site. All access attempts are logged.
      </p>
    </AdminShell>
  );
}

export function AdminSetupFlow({ secret, qr }: { secret: string; qr: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(setupAdmin, null);
  const [email, setEmail] = useState("");

  return (
    <AdminShell
      title="One-time owner setup"
      subtitle="Create the first admin account. This flow locks itself the moment it succeeds."
      wide
    >
      <form action={action} className="space-y-4">
        <input type="hidden" name="secret" value={secret} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <Field label="Your name" name="name" placeholder="Owner" />
            <Field
              label="Admin email"
              name="email"
              type="email"
              placeholder="you@yourdomain.com"
              value={email}
              onChange={setEmail}
            />
            <Field
              label="Password"
              name="password"
              type="password"
              placeholder="At least 12 characters"
              hint="Minimum 12 characters. Hashed with bcrypt — never stored in plain text."
            />
            <Field label="Confirm password" name="confirm" type="password" placeholder="Repeat it" />
          </div>

          <div className="rounded-2xl border border-mist bg-mist/40 p-4 text-center">
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-royal">
              <KeyRound size={12} /> Step 2 · Authenticator
            </p>
            <div className="mt-3 inline-flex min-h-[132px] items-center justify-center rounded-xl bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="Authenticator QR code" width={132} height={132} />
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-slate-500">
              Scan with Google Authenticator, 1Password or Authy. Or enter this key manually:
            </p>
            <code className="mt-1 block break-all rounded-lg bg-white px-2 py-1.5 text-[10.5px] font-semibold tracking-wider text-navy">
              {secret}
            </code>
            <Field
              label="6-digit code"
              name="code"
              placeholder="123456"
              inputMode="numeric"
              maxLength={6}
              className="mt-3 text-left"
            />
          </div>
        </div>

        {state?.error && <ErrorLine message={state.error} />}
        <button type="submit" disabled={pending} className="btn btn-primary w-full !py-3">
          {pending ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={15} />}
          Create owner account & sign in
        </button>
        <p className="text-center text-[10.5px] leading-relaxed text-slate-400">
          The TOTP secret is only used to verify codes. Keep your recovery code — the generated QR will not be shown
          twice.
        </p>
      </form>
    </AdminShell>
  );
}

function AdminShell({
  title,
  subtitle,
  children,
  wide,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-ocean to-royal px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`w-full ${wide ? "max-w-3xl" : "max-w-md"} rounded-[28px] border border-white/10 bg-white p-6 shadow-2xl sm:p-8`}
      >
        <div className="flex items-center gap-3">
          <DropShape size={44} idle />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-royal/70">Digital Drops</p>
            <h1 className="font-display text-xl font-extrabold text-navy">{title}</h1>
          </div>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-slate-500">{subtitle}</p>
        <div className="mt-5">{children}</div>
      </motion.div>
    </div>
  );
}

function Field({
  label,
  name,
  hint,
  className = "",
  onChange,
  ...rest
}: {
  label: string;
  name: string;
  hint?: string;
  className?: string;
  onChange?: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange">) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      <input
        name={name}
        required
        className="field"
        {...rest}
        onChange={onChange ? (e) => onChange(e.target.value) : (rest as any).onChange}
      />
      {hint && <span className="mt-1 block text-[10.5px] text-slate-400">{hint}</span>}
    </label>
  );
}

function ErrorLine({ message }: { message: string }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      role="alert"
      className="flex items-start gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-600"
    >
      <AlertCircle size={13} className="mt-0.5 shrink-0" /> {message}
    </motion.p>
  );
}
