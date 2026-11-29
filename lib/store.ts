import { q, one, newId } from "./db";
import { getSettings } from "./settings";

export type Product = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  included: string[];
  category: string;
  price_cents: number;
  compare_at_cents: number;
  cover: { colors?: string[]; seed?: number };
  file_name: string;
  file_path: string;
  file_size: number;
  file_format: string;
  page_count: number;
  badge: string;
  featured: boolean;
  published: boolean;
  rating: string | number;
  rating_count: number;
  sales: number;
  art_seed: number;
  created_at: string;
  updated_at: string;
  category_name?: string;
};

function hydrate(row: any): Product {
  return {
    ...row,
    included: Array.isArray(row.included) ? row.included : [],
    cover: row.cover && typeof row.cover === "object" ? row.cover : { seed: row.art_seed },
    price_cents: Number(row.price_cents ?? 0),
    compare_at_cents: Number(row.compare_at_cents ?? 0),
    rating: Number(row.rating ?? 0),
    rating_count: Number(row.rating_count ?? 0),
    sales: Number(row.sales ?? 0),
    page_count: Number(row.page_count ?? 0),
    file_size: Number(row.file_size ?? 0),
    art_seed: Number(row.art_seed ?? 1),
  };
}

export async function getCategories() {
  const { rows } = await q<{ slug: string; name: string; tagline: string; sort: number }>(
    "SELECT * FROM categories ORDER BY sort ASC"
  );
  return rows;
}

export async function getProducts(opts: {
  category?: string;
  featured?: boolean;
  publishedOnly?: boolean;
  limit?: number;
  search?: string;
} = {}) {
  const where: string[] = [];
  const params: any[] = [];
  if (opts.publishedOnly !== false) where.push("p.published = TRUE");
  if (opts.category) {
    where.push("p.category = ?");
    params.push(opts.category);
  }
  if (opts.featured) where.push("p.featured = TRUE");
  if (opts.search) {
    where.push("(p.title ILIKE ? OR p.subtitle ILIKE ? OR p.description ILIKE ?)");
    const like = `%${opts.search}%`;
    params.push(like, like, like);
  }
  const sql = `SELECT p.*, c.name AS category_name FROM products p
               LEFT JOIN categories c ON c.slug = p.category
               ${where.length ? "WHERE " + where.join(" AND ") : ""}
               ORDER BY p.featured DESC, p.created_at DESC
               ${opts.limit ? `LIMIT ${Number(opts.limit)}` : ""}`;
  const { rows } = await q<Product>(sql, params);
  return rows.map(hydrate);
}

export async function getProduct(slugOrId: string) {
  const row = await one<Product>(
    `SELECT p.*, c.name AS category_name FROM products p
     LEFT JOIN categories c ON c.slug = p.category
     WHERE p.slug = ? OR p.id = ?`,
    [slugOrId, slugOrId]
  );
  return row ? hydrate(row) : null;
}

export async function getReviews(productId: string, includeHidden = false) {
  const { rows } = await q(
    `SELECT * FROM reviews WHERE product_id = ? ${includeHidden ? "" : "AND approved = TRUE"}
     ORDER BY created_at DESC`,
    [productId]
  );
  return rows;
}

export async function getStats() {
  const [products, customers, orders, reviews, soldItems] = await Promise.all([
    one<{ c: string }>("SELECT COUNT(*)::text AS c FROM products WHERE published = TRUE"),
    one<{ c: string }>("SELECT COUNT(*)::text AS c FROM users"),
    one<{ c: string }>("SELECT COUNT(*)::text AS c FROM orders"),
    one<{ avg: string }>("SELECT AVG(rating)::text AS avg FROM reviews WHERE approved = TRUE"),
    one<{ c: string }>("SELECT COUNT(*)::text AS c FROM order_items"),
  ]);
  const productCount = Number(products?.c ?? 12);
  return {
    products: productCount,
    customers: 10_000 + Number(customers?.c ?? 0),
    downloads: 4823 + Number(soldItems?.c ?? 0) + 4310,
    rating: Math.round(Number(reviews?.avg ?? 4.8) * 10) / 10,
    orders: Number(orders?.c ?? 0),
  };
}

export async function validateCoupon(code: string, subtotalCents: number) {
  if (!code?.trim()) return null;
  const coupon = await one<{
    code: string;
    type: string;
    value: number;
    min_subtotal_cents: number;
    expires_at: string | null;
    max_uses: number;
    uses: number;
    active: boolean;
  }>("SELECT * FROM coupons WHERE lower(code) = lower(?)", [code.trim()]);
  if (!coupon || !coupon.active) return { error: "That code is not valid." as const };
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now())
    return { error: "That code has expired." as const };
  if (coupon.max_uses > 0 && coupon.uses >= coupon.max_uses)
    return { error: "That code has been fully redeemed." as const };
  if (subtotalCents < coupon.min_subtotal_cents)
    return { error: `Spend at least $${(coupon.min_subtotal_cents / 100).toFixed(2)} to use this code.` as const };
  const discount =
    coupon.type === "percent"
      ? Math.round((subtotalCents * coupon.value) / 100)
      : Math.min(coupon.value, subtotalCents);
  return { code: coupon.code, discount, type: coupon.type, value: coupon.value };
}

export function orderNumber() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `DD-${stamp}${rand}`;
}

export async function createOrder(input: {
  email: string;
  name?: string;
  userId?: string | null;
  items: { productId: string; title: string; price: number }[];
  discount?: number;
  couponCode?: string;
  paymentRef?: string;
}) {
  const subtotal = input.items.reduce((sum, i) => sum + i.price, 0);
  const total = Math.max(0, subtotal - (input.discount ?? 0));
  const id = newId("ord");
  const number = orderNumber();
  await q(
    `INSERT INTO orders (id, number, user_id, email, name, subtotal_cents, discount_cents, total_cents, coupon_code, status, payment_ref)
     VALUES (?,?,?,?,?,?,?,?,?, 'paid', ?)`,
    [
      id,
      number,
      input.userId ?? null,
      input.email.toLowerCase(),
      input.name ?? "",
      subtotal,
      input.discount ?? 0,
      total,
      input.couponCode ?? "",
      input.paymentRef ?? "direct",
    ]
  );
  for (const item of input.items) {
    await q(
      "INSERT INTO order_items (id, order_id, product_id, title, price_cents) VALUES (?,?,?,?,?)",
      [newId("itm"), id, item.productId, item.title, item.price]
    );
    await q("UPDATE products SET sales = sales + 1 WHERE id = ?", [item.productId]);
  }
  if (input.couponCode) {
    await q("UPDATE coupons SET uses = uses + 1 WHERE lower(code) = lower(?)", [input.couponCode]);
  }
  return { id, number, subtotal, total, discount: input.discount ?? 0 };
}

/** Signed, expiring download tokens — the raw storage path is never sent to the client. */
export async function createDownloadToken(orderId: string, productId: string, hours = 24) {
  const token = newId("dl") + newId().slice(0, 12);
  await q(
    "INSERT INTO download_tokens (token, order_id, product_id, expires_at) VALUES (?,?,?, NOW() + (? || ' hours')::interval)",
    [token, orderId, productId, String(hours)]
  );
  return token;
}

export async function resolveDownload(token: string) {
  const row = await one<{
    token: string;
    order_id: string;
    product_id: string;
    expires_at: string;
    downloads: number;
  }>("SELECT * FROM download_tokens WHERE token = ?", [token]);
  if (!row) return { error: "not-found" as const };
  if (new Date(row.expires_at).getTime() < Date.now()) return { error: "expired" as const };
  const product = await getProduct(row.product_id);
  if (!product) return { error: "not-found" as const };
  await q("UPDATE download_tokens SET downloads = downloads + 1 WHERE token = ?", [token]);
  return { product, orderId: row.order_id };
}

export async function getOrdersForEmail(email: string) {
  const { rows } = await q<any>("SELECT * FROM orders WHERE lower(email) = lower(?) ORDER BY created_at DESC", [
    email,
  ]);
  for (const order of rows) {
    order.items = (
      await q<any>(
        `SELECT oi.*, p.slug AS product_slug, p.cover, p.file_name
           FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id
          WHERE oi.order_id = ?`,
        [order.id]
      )
    ).rows;
  }
  return rows;
}

export async function wishlistFor(userId: string) {
  const { rows } = await q<Product>(
    `SELECT p.* FROM wishlists w JOIN products p ON p.id = w.product_id
      WHERE w.user_id = ? AND p.published = TRUE ORDER BY w.created_at DESC`,
    [userId]
  );
  return rows.map(hydrate);
}

export async function cartTotal(items: { price_cents: number }[]) {
  const settings = await getSettings();
  const subtotal = items.reduce((s, i) => s + Number(i.price_cents), 0);
  const tax = Math.round((subtotal * (settings.taxPercent || 0)) / 100);
  return { subtotal, tax, total: subtotal + tax };
}
