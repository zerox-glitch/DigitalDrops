import { NextResponse } from "next/server";
import { q, one } from "@/lib/db";
import { getProduct, createOrder, createDownloadToken } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { sendOrderEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

/** Stripe webhook: the only place a paid order is fulfilled in Stripe mode. */
export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return NextResponse.json({ error: "Stripe not configured" }, { status: 501 });

  const { default: Stripe } = await import("stripe");
  const stripe = new Stripe(key);
  const signature = request.headers.get("stripe-signature") ?? "";
  const payload = await request.text();

  let event: any;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (error) {
    console.error("[stripe] signature failed", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") return NextResponse.json({ received: true });

  const session = event.data.object as any;
  const orderId = session.metadata?.orderId;
  if (!orderId) return NextResponse.json({ received: true });

  const pending = await one<any>("SELECT * FROM orders WHERE id = ?", [orderId]);
  if (!pending || pending.status === "paid") return NextResponse.json({ received: true });

  const items = await q<any>("SELECT product_id, title, price_cents FROM order_items WHERE order_id = ?", [
    orderId,
  ]);
  let lineItems = items.rows;
  if (lineItems.length === 0) {
    // pending orders keep their cart in the session metadata
    const ids: string[] = JSON.parse(session.metadata?.items ?? "[]");
    lineItems = [];
    for (const id of ids) {
      const product = await getProduct(id);
      if (product) lineItems.push({ product_id: product.id, title: product.title, price_cents: product.price_cents });
    }
  }

  await q("DELETE FROM orders WHERE id = ?", [orderId]);
  const order = await createOrder({
    email: session.customer_details?.email ?? pending.email,
    name: session.customer_details?.name ?? pending.name,
    userId: pending.user_id,
    items: lineItems.map((i) => ({ productId: i.product_id, title: i.title, price: i.price_cents })),
    discount: pending.discount_cents,
    couponCode: pending.coupon_code,
    paymentRef: session.id,
  });

  const settings = await getSettings();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const links = [];
  for (const item of lineItems) {
    const token = await createDownloadToken(order.id, item.product_id, 24 * 30);
    links.push({ title: item.title, url: `${origin}/api/download/${token}`, price: money(item.price_cents, settings.currencySymbol) });
  }

  await sendOrderEmail({
    to: session.customer_details?.email ?? pending.email,
    name: session.customer_details?.name ?? "",
    orderNumber: order.number,
    items: links,
    total: money(order.total, settings.currencySymbol),
  });

  return NextResponse.json({ received: true });
}
