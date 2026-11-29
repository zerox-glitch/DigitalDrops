import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { q, one, newId } from "@/lib/db";

const schema = z.object({
  productId: z.string().max(80),
  rating: z.number().int().min(1).max(5),
  body: z.string().min(10).max(1500),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to leave a review." }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Write at least a sentence and pick a rating." }, { status: 400 });
  const { productId, rating, body } = parsed.data;

  const purchased = await one(
    `SELECT 1 FROM orders o JOIN order_items oi ON oi.order_id = o.id
      WHERE lower(o.email) = lower(?) AND oi.product_id = ? AND o.status = 'paid' LIMIT 1`,
    [user.email, productId]
  );

  const existing = await one("SELECT id FROM reviews WHERE product_id = ? AND user_id = ?", [
    productId,
    user.id,
  ]);
  if (existing) return NextResponse.json({ error: "You've already reviewed this one." }, { status: 400 });

  const id = newId("rev");
  await q(
    `INSERT INTO reviews (id, product_id, user_id, name, rating, body, verified, approved)
     VALUES (?,?,?,?,?,?,?,TRUE)`,
    [id, productId, user.id, user.name || user.email.split("@")[0], rating, body, !!purchased]
  );

  const stats = await one<{ avg: string; count: string }>(
    "SELECT AVG(rating)::text AS avg, COUNT(*)::text AS count FROM reviews WHERE product_id = ? AND approved = TRUE",
    [productId]
  );
  await q("UPDATE products SET rating = ?, rating_count = ? WHERE id = ?", [
    Number(stats?.avg ?? rating).toFixed(2),
    Number(stats?.count ?? 1),
    productId,
  ]);

  return NextResponse.json({ ok: true, verified: !!purchased });
}
