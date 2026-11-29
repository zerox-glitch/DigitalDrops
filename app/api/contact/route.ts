import { NextResponse } from "next/server";
import { z } from "zod";
import { q, newId } from "@/lib/db";
import { sendContactAck } from "@/lib/email";

const schema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  subject: z.string().max(160).optional().default(""),
  message: z.string().min(10).max(4000),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json({ error: "Please check the fields and try again." }, { status: 400 });
    const { name, email, subject, message } = parsed.data;
    await q("INSERT INTO messages (id, name, email, subject, body) VALUES (?,?,?,?,?)", [
      newId("msg"),
      name,
      email.toLowerCase(),
      subject,
      message,
    ]);
    await sendContactAck(email, name);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not send your message." }, { status: 500 });
  }
}
