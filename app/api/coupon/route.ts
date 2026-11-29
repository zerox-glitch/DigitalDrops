import { NextResponse } from "next/server";
import { validateCoupon } from "@/lib/store";

export async function POST(request: Request) {
  const { code, subtotal } = await request.json();
  if (typeof subtotal !== "number" || subtotal < 0)
    return NextResponse.json({ error: "Invalid cart." }, { status: 400 });
  const result = await validateCoupon(String(code ?? ""), subtotal);
  if (!result) return NextResponse.json({ error: "Enter a code first." }, { status: 400 });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result);
}
