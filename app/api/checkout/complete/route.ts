import { NextResponse } from "next/server";
import { z } from "zod";
import { q, one } from "@/lib/db";
import { getProduct, createOrder, createDownloadToken } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { sendOrderEmail } from "@/lib/email";
import { getSessionUser } from "@/lib/auth";

const schema = z.object({
  orderId: z.string().max(80),
  email: z.string().email().max(200),
  name: z.string().max(120).optional().default(""),
  items: z.array(z.string().max(80)).min(1).max(40),
  coupon: z.string().max(40).optional().default(""),
});

/**
 * "Direct" test-mode completion. Used when no Stripe keys are configured so the
 * purchase → instant download flow works end to end in a preview/demo deploy.
 * With Stripe configured, orders are fulfilled by the webhook instead.
 */
export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid order." }, { status: 400 });
    const { orderId, email, name, items } = parsed.data;

    const pending = await one<{ id: string; status: string; discount_cents: number; coupon_code: string }>(
      "SELECT id, status, discount_cents, coupon_code FROM orders WHERE id = ?",
      [orderId]
    );
    if (!pending) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (pending.status === "paid") return NextResponse.json({ ok: true, orderId });

    const products: NonNullable<Awaited<ReturnType<typeof getProduct>>>[] = [];
    for (const id of items) {
      const product = await getProduct(id);
      if (product) products.push(product);
    }
    if (products.length === 0) return NextResponse.json({ error: "No items." }, { status: 400 });

    await q("DELETE FROM orders WHERE id = ?", [orderId]);

    const user = await getSessionUser();
    const order = await createOrder({
      email,
      name,
      userId: user?.id ?? null,
      items: products.map((p) => ({ productId: p.id, title: p.title, price: p.price_cents })),
      discount: pending.discount_cents,
      couponCode: pending.coupon_code,
      paymentRef: "direct-test-mode",
    });

    const settings = await getSettings();
    const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const links: { title: string; url: string }[] = [];
    for (const p of products) {
      const token = await createDownloadToken(order.id, p.id, 24 * 30);
      links.push({ title: p.title, url: `${origin}/api/download/${token}` });
    }

    await sendOrderEmail({
      to: email,
      name,
      orderNumber: order.number,
      items: links.map((l, i) => ({
        title: l.title,
        url: l.url,
        price: money(products[i].price_cents, settings.currencySymbol),
      })),
      total: money(order.total, settings.currencySymbol),
    });

    return NextResponse.json({ ok: true, orderId: order.id, number: order.number });
  } catch (error) {
    console.error("[checkout:complete]", error);
    return NextResponse.json({ error: "Could not complete the order." }, { status: 500 });
  }
}
