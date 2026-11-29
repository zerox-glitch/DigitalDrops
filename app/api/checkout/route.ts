import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getProduct, validateCoupon } from "@/lib/store";
import { q, one } from "@/lib/db";

const schema = z.object({
  email: z.string().email().max(200),
  name: z.string().max(120).optional().default(""),
  items: z.array(z.object({ id: z.string().max(80) })).min(1).max(40),
  coupon: z.string().max(40).optional().default(""),
});

/**
 * Creates the pending order + Stripe Checkout Session. When Stripe keys are
 * absent the caller falls back to /api/checkout/complete (direct mode), so the
 * whole purchase → download flow still works end to end.
 */
export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please check your details." }, { status: 400 });
    const { email, name, items, coupon } = parsed.data;

    const products = [];
    for (const item of items) {
      const product = await getProduct(item.id);
      if (!product || !product.published)
        return NextResponse.json({ error: "One of those products is no longer available." }, { status: 400 });
      products.push(product);
    }

    const subtotal = products.reduce((sum, p) => sum + p.price_cents, 0);
    const couponResult = coupon ? await validateCoupon(coupon, subtotal) : null;
    const discount =
      couponResult && !("error" in couponResult) ? couponResult.discount : 0;
    const total = Math.max(0, subtotal - discount);

    const user = await getSessionUser();
    const orderId = `ord_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

    // A short-lived pending record lets the success page find the order.
    await q(
      `INSERT INTO orders (id, number, user_id, email, name, subtotal_cents, discount_cents, total_cents, coupon_code, status, payment_ref)
       VALUES (?,?,?,?,?,?,?,?,?,'pending','')`,
      [
        orderId,
        `PEND-${orderId.slice(-6).toUpperCase()}`,
        user?.id ?? null,
        email.toLowerCase(),
        name,
        subtotal,
        discount,
        total,
        couponResult && !("error" in couponResult) ? couponResult.code : "",
      ]
    );

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey) {
      const { default: Stripe } = await import("stripe");
      const stripe = new Stripe(stripeKey);
      const origin = new URL(request.url).origin;
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: email,
        line_items: products.map((p) => ({
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: p.price_cents,
            product_data: { name: p.title, description: p.subtitle },
          },
        })),
        metadata: {
          orderId,
          coupon: couponResult && !("error" in couponResult) ? couponResult.code : "",
          items: JSON.stringify(products.map((p) => p.id)),
          discount: String(discount),
          subtotal: String(subtotal),
        },
        ...(discount > 0
          ? await (async () => {
              const percent = Math.round((discount / subtotal) * 100);
              const coupon = await stripe.coupons.create({
                percent_off: percent,
                duration: "once",
                name: "Digital Drops discount",
              });
              return { discounts: [{ coupon: coupon.id }] };
            })()
          : {}),
        success_url: `${origin}/checkout/success?order=${orderId}&session={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout?cancelled=1`,
      });
      await q("UPDATE orders SET payment_ref = ? WHERE id = ?", [session.id, orderId]);
      return NextResponse.json({ mode: "stripe", url: session.url, orderId });
    }

    // ---- direct mode (no Stripe keys configured) ----
    return NextResponse.json({ mode: "direct", orderId, amount: total });
  } catch (error) {
    console.error("[checkout]", error);
    return NextResponse.json({ error: "Checkout could not start. Please try again." }, { status: 500 });
  }
}

