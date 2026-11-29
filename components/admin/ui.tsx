"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { ActionState } from "@/app/admin/actions";

export function Panel({
  title,
  description,
  children,
  action,
  className = "",
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-mist bg-white ${className}`}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-mist px-4 py-3 sm:px-5">
          <div>
            {title && <h2 className="font-display text-[15px] font-bold text-navy">{title}</h2>}
            {description && <p className="mt-0.5 text-[11.5px] text-slate-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "blue",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "blue" | "aqua" | "navy" | "green";
}) {
  const tones: Record<string, string> = {
    blue: "from-royal to-bright",
    aqua: "from-bright to-aqua",
    navy: "from-navy to-ocean",
    green: "from-emerald-500 to-teal-400",
  };
  return (
    <div className="relative overflow-hidden rounded-2xl border border-mist bg-white p-4">
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tones[tone]}`} />
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-1.5 font-display text-2xl font-extrabold text-navy">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}

export function Field({
  label,
  name,
  hint,
  className = "",
  children,
  ...rest
}: {
  label: string;
  name?: string;
  hint?: string;
  className?: string;
  children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      {children ?? <input name={name} className="field !py-2.5 !text-[13px]" {...rest} />}
      {hint && <span className="mt-1 block text-[10.5px] leading-relaxed text-slate-400">{hint}</span>}
    </label>
  );
}

export function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-mist bg-mist/30 px-3 py-2.5">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-royal" />
      <span className="text-[12.5px] font-medium text-navy">{label}</span>
    </label>
  );
}

export function SubmitButton({
  children,
  pending,
  className = "",
}: {
  children: React.ReactNode;
  pending?: boolean;
  className?: string;
}) {
  return (
    <button type="submit" disabled={pending} className={`btn btn-primary !py-2.5 !text-[13px] ${className}`}>
      {pending && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state) return null;
  return (
    <p
      role="status"
      className={`flex items-start gap-1.5 rounded-lg px-3 py-2 text-[11.5px] ${
        state.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
      }`}
    >
      {state.ok ? <CheckCircle2 size={13} className="mt-0.5" /> : <AlertCircle size={13} className="mt-0.5" />}
      {state.message}
    </p>
  );
}

export function Badge({ children, tone = "blue" }: { children: React.ReactNode; tone?: "blue" | "green" | "amber" | "slate" | "rose" }) {
  const tones: Record<string, string> = {
    blue: "bg-sky/15 text-ocean",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    slate: "bg-slate-100 text-slate-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function useFormAction(
  action: (prev: ActionState, form: FormData) => Promise<ActionState>
) {
  return useActionState<ActionState, FormData>(action, null);
}
