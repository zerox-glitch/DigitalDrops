import { NextResponse } from "next/server";
import { z } from "zod";
import { q } from "@/lib/db";
import { sendNewsletterEmail } from "@/lib/email";

const schema = z.object({ email: z.string().email().max(200) });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
    const email = parsed.data.email.toLowerCase();
    await q(
      "INSERT INTO newsletter (email) VALUES (?) ON CONFLICT (email) DO NOTHING",
      [email]
    );
    await sendNewsletterEmail(email);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not subscribe right now." }, { status: 500 });
  }
}
