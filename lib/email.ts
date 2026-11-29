import { getSettings } from "./settings";

type OrderEmailInput = {
  to: string;
  name?: string;
  orderNumber: string;
  items: { title: string; url: string; price: string }[];
  total: string;
};

function shell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#E0F2FE;font-family:Inter,Helvetica,Arial,sans-serif;color:#06182E">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#E0F2FE;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:linear-gradient(135deg,#06182E,#0A2540 60%,#1D4ED8);border-radius:24px;padding:32px">
        <tr><td style="padding-bottom:8px">
          <span style="display:inline-block;font-size:20px;font-weight:700;color:#fff;letter-spacing:-0.02em">Digital <span style="background:linear-gradient(90deg,#38BDF8,#22D3EE);-webkit-background-clip:text;background-clip:text;color:#38BDF8">Drops</span></span>
        </td></tr>
        <tr><td style="font-size:26px;font-weight:700;color:#fff;letter-spacing:-0.02em;padding:8px 0 4px">${title}</td></tr>
        <tr><td style="color:#94A3B8;font-size:15px;line-height:1.6">${body}</td></tr>
        <tr><td style="padding-top:28px;border-top:1px solid rgba(148,163,184,.25);margin-top:24px"></td></tr>
        <tr><td style="color:#64748b;font-size:12px">Questions? Just reply to this email — a person reads every one.</td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

async function deliver(subject: string, html: string, to: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Digital Drops <hello@digitaldrops.store>";
  if (!key) {
    console.info(`[email:skipped] no RESEND_API_KEY — would have sent "${subject}" to ${to}`);
    return { delivered: false, reason: "no-key" as const };
  }
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(key);
    await resend.emails.send({ from, to, subject, html });
    return { delivered: true as const };
  } catch (error) {
    console.error("[email:error]", error);
    return { delivered: false, reason: "error" as const };
  }
}

export async function sendOrderEmail(input: OrderEmailInput) {
  const settings = await getSettings();
  const rows = input.items
    .map(
      (i) => `<tr>
        <td style="padding:10px 0;color:#fff;font-size:14px">${escapeHtml(i.title)}</td>
        <td align="right" style="padding:10px 0;color:#94A3B8;font-size:14px">${i.price}</td>
        <td align="right" style="padding:10px 0 10px 12px"><a href="${i.url}" style="color:#0A2540;background:linear-gradient(135deg,#2563EB,#38BDF8);text-decoration:none;font-size:13px;font-weight:600;padding:8px 14px;border-radius:999px;display:inline-block">Download</a></td>
      </tr>`
    )
    .join("");

  const html = shell(
    "Your drops are ready",
    `<p style="margin:0 0 12px">Thanks${input.name ? `, ${escapeHtml(input.name)}` : ""} — order <strong style="color:#fff">${input.orderNumber}</strong> is paid and every file is unlocked.</p>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
     <p style="margin:16px 0 0;color:#fff;font-size:15px">Total paid: <strong>${input.total}</strong></p>
     <p style="margin:12px 0 0">These links are good for 30 days, and everything stays in your library at ${escapeHtml(process.env.NEXT_PUBLIC_SITE_URL || "")}/account — forever.</p>`
  );
  return deliver("Your Digital Drops download is ready", html, input.to).then((r) => ({ ...r, settings }));
}

export async function sendNewsletterEmail(to: string) {
  const html = shell(
    "You're on the list",
    `<p style="margin:0 0 12px">Welcome in. Once a month you'll get one free product — hand-picked, no filler, nothing to unsubscribe from twice.</p>
     <p style="margin:0 0 12px">Reply to this email any time with what you're working on. It helps us make better drops.</p>
     <p style="margin:0;color:#38BDF8">— Digital Drops</p>`
  );
  return deliver("Welcome to the drop list", html, to);
}

export async function sendContactAck(to: string, name: string) {
  const html = shell(
    "Message received",
    `<p style="margin:0 0 12px">Hi ${escapeHtml(name || "there")} — we've got your message and a real person will reply within one working day.</p>`,
  );
  return deliver("We got your message", html, to);
}

export async function sendAdminResetEmail(to: string, url: string) {
  const html = shell(
    "Reset your admin password",
    `<p style="margin:0 0 12px">Use the single-use link below within 30 minutes to set a new password.</p>
     <p><a href="${url}" style="color:#0A2540;background:linear-gradient(135deg,#2563EB,#38BDF8);text-decoration:none;font-weight:600;padding:12px 20px;border-radius:999px;display:inline-block">Reset password</a></p>
     <p style="margin:16px 0 0">If you didn't ask for this, ignore it — nothing changes.</p>`
  );
  return deliver("Admin password reset", html, to);
}

function escapeHtml(value: string) {
  return String(value ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string
  );
}
