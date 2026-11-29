import { requireAdmin, csrfToken } from "@/lib/admin";
import { q } from "@/lib/db";
import { resolveMessage } from "@/app/admin/actions";
import { Badge, Panel } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminMessages() {
  await requireAdmin();
  const [messages, csrf, subs] = await Promise.all([
    q<any>("SELECT * FROM messages ORDER BY created_at DESC LIMIT 100"),
    csrfToken(),
    q<any>("SELECT * FROM newsletter ORDER BY created_at DESC LIMIT 100"),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Messages</h2>
        <p className="text-[12px] text-slate-500">
          {messages.rows.filter((m) => !m.handled).length} unhandled · {subs.rows.length} newsletter subscribers.
        </p>
      </div>

      <Panel title="Contact form">
        <ul className="divide-y divide-mist">
          {messages.rows.map((message) => (
            <li key={message.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12.5px] font-semibold text-navy">{message.name}</span>
                <a href={`mailto:${message.email}`} className="text-[11px] text-royal hover:underline">
                  {message.email}
                </a>
                {message.handled ? <Badge tone="slate">Handled</Badge> : <Badge tone="amber">New</Badge>}
                <span className="ml-auto text-[10.5px] text-slate-400">
                  {new Date(message.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </div>
              {message.subject && <p className="mt-1 text-[12px] font-medium text-slate-700">{message.subject}</p>}
              <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-slate-600">{message.body}</p>
              <div className="mt-2 flex gap-2">
                <a
                  href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject || "Your Digital Drops message"}`)}`}
                  className="rounded-lg border border-mist px-2.5 py-1.5 text-[10.5px] font-semibold text-royal transition hover:border-royal"
                >
                  Reply by email
                </a>
                {!message.handled && (
                  <form action={resolveMessage}>
                    <input type="hidden" name="csrf" value={csrf} />
                    <input type="hidden" name="id" value={message.id} />
                    <button className="rounded-lg border border-mist px-2.5 py-1.5 text-[10.5px] font-semibold text-slate-600 transition hover:border-sky">
                      Mark handled
                    </button>
                  </form>
                )}
              </div>
            </li>
          ))}
          {messages.rows.length === 0 && <li className="py-6 text-center text-[12px] text-slate-400">No messages yet.</li>}
        </ul>
      </Panel>

      <Panel title="Newsletter subscribers" description="One free product goes out on the first of each month">
        <ul className="grid gap-1.5 text-[12px] sm:grid-cols-2 lg:grid-cols-3">
          {subs.rows.map((sub) => (
            <li key={sub.email} className="truncate rounded-lg bg-mist/40 px-2.5 py-1.5 text-slate-600">
              {sub.email}
            </li>
          ))}
          {subs.rows.length === 0 && <li className="text-slate-400">No subscribers yet.</li>}
        </ul>
      </Panel>
    </div>
  );
}
