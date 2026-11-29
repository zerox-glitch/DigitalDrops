import { NextResponse } from "next/server";
import { z } from "zod";
import { signUp } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json({ error: "Use a real name, a valid email and 8+ character password." }, { status: 400 });
    const user = await signUp(parsed.data.email, parsed.data.password, parsed.data.name);
    return NextResponse.json({ ok: true, user });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create the account." },
      { status: 400 }
    );
  }
}
