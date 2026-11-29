"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { DropShape } from "@/components/WaterDrop";

export function ContactForm({ supportEmail }: { supportEmail: string }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send your message.");
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center rounded-[26px] border border-aqua/40 bg-gradient-to-br from-mist/60 to-white p-10 text-center"
      >
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 14 }}
          className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-bright to-aqua text-white"
        >
          <CheckCircle2 size={30} />
        </motion.span>
        <h2 className="mt-5 font-display text-2xl font-bold text-navy">Message received</h2>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Thanks {form.name.split(" ")[0]} — a real person will reply within one working day. Check your inbox for a
          confirmation.
        </p>
        <button
          onClick={() => {
            setForm({ name: "", email: "", subject: "", message: "" });
            setState("idle");
          }}
          className="btn btn-ghost mt-6 !py-2.5 !text-sm"
        >
          Send another
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[26px] border border-mist bg-white p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold text-navy">Send a message</h2>
      <p className="mt-1 text-sm text-slate-500">
        Questions about a file, a licence or an order? This goes straight to a human.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Name</span>
          <input
            required
            minLength={2}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="field"
            placeholder="Alex Rivera"
            autoComplete="name"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Email</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="field"
            placeholder="you@studio.com"
            autoComplete="email"
          />
        </label>
      </div>
      <label className="mt-3 block">
        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Subject</span>
        <input
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          className="field"
          placeholder="Question about the Studio Finance Kit"
        />
      </label>
      <label className="mt-3 block">
        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Message</span>
        <textarea
          required
          minLength={10}
          rows={5}
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          className="field resize-none"
          placeholder="Tell us what you need."
        />
      </label>
      {error && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-[12px] text-rose-600">
          <AlertCircle size={13} /> {error}
        </p>
      )}
      <button type="submit" disabled={state === "loading"} className="btn btn-primary mt-4 w-full !py-3">
        {state === "loading" ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
        Send message
      </button>
      <p className="mt-3 text-center text-[11px] text-slate-400">
        Prefer email? Write to{" "}
        <a href={`mailto:${supportEmail}`} className="font-semibold text-royal hover:underline">
          {supportEmail}
        </a>
      </p>
    </form>
  );
}

export function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-mist overflow-hidden rounded-[26px] border border-mist bg-white">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${i}`}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-mist/30"
            >
              <span className="text-[14px] font-semibold text-navy">{item.q}</span>
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full border transition ${
                  isOpen ? "rotate-45 border-royal bg-royal text-white" : "border-mist text-royal"
                }`}
                aria-hidden
              >
                +
              </span>
            </button>
            <motion.div
              id={`faq-panel-${i}`}
              initial={false}
              animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <p className="px-5 pb-4 text-[13px] leading-relaxed text-slate-500">{item.a}</p>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

export function ContactDecor() {
  return (
    <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-navy via-ocean to-royal p-7 text-white">
      <div aria-hidden className="absolute -right-10 -top-10 size-44 rounded-full bg-sky/20 blur-2xl" />
      <DropShape size={56} idle />
      <h3 className="mt-5 font-display text-xl font-bold">We answer everything</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        Licensing question, broken file, invoice needed for your accountant — send it over. Average reply time is under
        four working hours.
      </p>
      <ul className="mt-5 space-y-2.5 text-[12.5px] text-slate-300">
        {[
          "Monday to Friday, 9am–6pm PT",
          "Every purchase includes email support",
          "30-day fix-or-refund promise",
        ].map((item) => (
          <li key={item} className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-aqua" /> {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
