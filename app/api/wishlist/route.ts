import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { q, one } from "@/lib/db";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to save a wishlist." }, { status: 401 });
  const { productId, active } = await request.json();
  if (!productId) return NextResponse.json({ error: "Missing product." }, { status: 400 });
  if (active) {
    await q(
      "INSERT INTO wishlists (id, user_id, product_id) VALUES (?,?,?) ON CONFLICT (user_id, product_id) DO NOTHING",
      [`wl_${user.id}_${productId}`.slice(0, 60), user.id, productId]
    );
  } else {
    await q("DELETE FROM wishlists WHERE user_id = ? AND product_id = ?", [user.id, productId]);
  }
  const count = await one<{ c: string }>(
    "SELECT COUNT(*)::text AS c FROM wishlists WHERE user_id = ?",
    [user.id]
  );
  return NextResponse.json({ ok: true, count: Number(count?.c ?? 0) });
}
