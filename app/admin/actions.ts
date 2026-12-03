"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { q, one, newId } from "@/lib/db";
import { requireAdmin, requireOwner, assertCsrf, audit, getAdmin, endAdminSession } from "@/lib/admin";
import { saveProductFile, deleteProductFile } from "@/lib/storage";
import { saveSettings, getSettings } from "@/lib/settings";

function str(form: FormData, key: string, fallback = "") {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : fallback;
}

function num(form: FormData, key: string, fallback = 0) {
  const value = Number(str(form, key, String(fallback)));
  return Number.isFinite(value) ? value : fallback;
}

function cents(form: FormData, key: string) {
  return Math.max(0, Math.round(num(form, key) * 100));
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 70);
}

export type ActionState = { ok: boolean; message: string } | null;

/* ----------------------------- products ----------------------------- */
export async function saveProduct(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    await assertCsrf(str(form, "csrf"));
    const id = str(form, "id");
    const title = str(form, "title");
    if (title.length < 3) return { ok: false, message: "Give the product a real title." };

    const slug = slugify(str(form, "slug") || title);
    const included = str(form, "included")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const colors = [
      str(form, "color1", "#1D4ED8"),
      str(form, "color2", "#22D3EE"),
      str(form, "color3", "#06182E"),
    ];

    const file = form.get("file");
    let uploaded: Awaited<ReturnType<typeof saveProductFile>> = null;
    if (file instanceof File && file.size > 0) {
      uploaded = await saveProductFile(file);
    }

    const fields = {
      title,
      slug,
      subtitle: str(form, "subtitle"),
      description: str(form, "description"),
      included: JSON.stringify(included),
      category: str(form, "category", "ebooks"),
      price_cents: cents(form, "price"),
      compare_at_cents: cents(form, "compareAt"),
      cover: JSON.stringify({ colors, seed: num(form, "seed", 1) }),
      file_format: uploaded?.format ?? str(form, "fileFormat", "PDF"),
      page_count: Math.round(num(form, "pages")),
      badge: str(form, "badge"),
      featured: form.get("featured") === "on",
      published: form.get("published") === "on",
      art_seed: Math.round(num(form, "seed", 1)),
    };

    if (id) {
      const existing = await one<{ file_path: string }>("SELECT file_path FROM products WHERE id = ?", [id]);
      if (!existing) return { ok: false, message: "That product no longer exists." };
      await q(
        `UPDATE products SET title=?, slug=?, subtitle=?, description=?, included=?, category=?,
           price_cents=?, compare_at_cents=?, cover=?, file_format=?, page_count=?, badge=?,
           featured=?, published=?, art_seed=?, updated_at=NOW(),
           file_path = COALESCE(?, file_path),
           file_name = COALESCE(?, file_name),
           file_size = COALESCE(?, file_size)
         WHERE id = ?`,
        [
          fields.title,
          fields.slug,
          fields.subtitle,
          fields.description,
          fields.included,
          fields.category,
          fields.price_cents,
          fields.compare_at_cents,
          fields.cover,
          fields.file_format,
          fields.page_count,
          fields.badge,
          fields.featured,
          fields.published,
          fields.art_seed,
          uploaded?.storedName ?? null,
          uploaded?.originalName ?? null,
          uploaded?.size ?? null,
          id,
        ]
      );
      if (uploaded && existing.file_path) await deleteProductFile(existing.file_path);
      await audit(admin.email, "product.updated", `${title} (${id})`);
    } else {
      const newProductId = newId("prd");
      await q(
        `INSERT INTO products (id, slug, title, subtitle, description, included, category, price_cents,
            compare_at_cents, cover, file_format, page_count, badge, featured, published, art_seed,
            file_path, file_name, file_size, rating, rating_count)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,0)`,
        [
          newProductId,
          fields.slug,
          fields.title,
          fields.subtitle,
          fields.description,
          fields.included,
          fields.category,
          fields.price_cents,
          fields.compare_at_cents,
          fields.cover,
          fields.file_format,
          fields.page_count,
          fields.badge,
          fields.featured,
          fields.published,
          fields.art_seed,
          uploaded?.storedName ?? "",
          uploaded?.originalName ?? "",
          uploaded?.size ?? 0,
        ]
      );
      await audit(admin.email, "product.created", `${title} (${newProductId})`);
    }

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");
    return { ok: true, message: id ? "Product saved." : "Product created." };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}

export async function togglePublished(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const id = str(form, "id");
  const product = await one<{ published: boolean; title: string }>("SELECT published, title FROM products WHERE id = ?", [id]);
  if (!product) return;
  await q("UPDATE products SET published = ? WHERE id = ?", [!product.published, id]);
  await audit(admin.email, "product.published", `${product.title} → ${!product.published}`);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function toggleFeatured(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const id = str(form, "id");
  const product = await one<{ featured: boolean; title: string }>("SELECT featured, title FROM products WHERE id = ?", [id]);
  if (!product) return;
  await q("UPDATE products SET featured = ? WHERE id = ?", [!product.featured, id]);
  await audit(admin.email, "product.featured", `${product.title} → ${!product.featured}`);
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function deleteProduct(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const id = str(form, "id");
  const product = await one<{ file_path: string; title: string }>("SELECT file_path, title FROM products WHERE id = ?", [id]);
  if (!product) return;
  await q("DELETE FROM products WHERE id = ?", [id]);
  if (product.file_path) await deleteProductFile(product.file_path);
  await audit(admin.email, "product.deleted", product.title);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

/* ------------------------------ coupons ----------------------------- */
export async function saveCoupon(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireOwner();
  try {
    await assertCsrf(str(form, "csrf"));
    const code = str(form, "code").toLowerCase().replace(/\s/g, "");
    if (!code) return { ok: false, message: "A code is required." };
    const value = Math.max(1, Math.round(num(form, "value", 10)));
    const maxUses = Math.max(0, Math.round(num(form, "maxUses", 0)));
    const expires = str(form, "expires");
    await q(
      `INSERT INTO coupons (code, type, value, min_subtotal_cents, expires_at, max_uses, active)
       VALUES (?,?,?,?,?,?,TRUE)
       ON CONFLICT (code) DO UPDATE SET type = EXCLUDED.type, value = EXCLUDED.value,
         min_subtotal_cents = EXCLUDED.min_subtotal_cents, expires_at = EXCLUDED.expires_at,
         max_uses = EXCLUDED.max_uses, active = TRUE`,
      [
        code,
        str(form, "type", "percent"),
        value,
        cents(form, "minSubtotal"),
        expires ? new Date(expires).toISOString() : null,
        maxUses,
      ]
    );
    await audit(admin.email, "coupon.saved", code);
    revalidatePath("/admin/coupons");
    return { ok: true, message: `Coupon ${code.toUpperCase()} saved.` };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}

export async function deleteCoupon(form: FormData) {
  const admin = await requireOwner();
  await assertCsrf(str(form, "csrf"));
  const code = str(form, "code").toLowerCase();
  await q("DELETE FROM coupons WHERE lower(code) = lower(?)", [code]);
  await audit(admin.email, "coupon.deleted", code);
  revalidatePath("/admin/coupons");
}

/* ------------------------------- reviews ---------------------------- */
export async function moderateReview(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const id = str(form, "id");
  const review = await one<{ approved: boolean; product_id: string; name: string }>(
    "SELECT approved, product_id, name FROM reviews WHERE id = ?",
    [id]
  );
  if (!review) return;
  await q("UPDATE reviews SET approved = ? WHERE id = ?", [!review.approved, id]);
  const stats = await one<{ avg: string; count: string }>(
    "SELECT AVG(rating)::text AS avg, COUNT(*)::text AS count FROM reviews WHERE product_id = ? AND approved = TRUE",
    [review.product_id]
  );
  await q("UPDATE products SET rating = ?, rating_count = ? WHERE id = ?", [
    Number(stats?.avg ?? 0).toFixed(2),
    Number(stats?.count ?? 0),
    review.product_id,
  ]);
  await audit(admin.email, "review.moderated", `${review.name} → ${!review.approved ? "visible" : "hidden"}`);
  revalidatePath("/admin/reviews");
}

export async function deleteReview(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const id = str(form, "id");
  await q("DELETE FROM reviews WHERE id = ?", [id]);
  await audit(admin.email, "review.deleted", id);
  revalidatePath("/admin/reviews");
}

/* ------------------------------- content ---------------------------- */
export async function saveContent(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireOwner();
  try {
    await assertCsrf(str(form, "csrf"));
    const faq = [];
    for (let i = 0; i < 10; i++) {
      const question = str(form, `faq_q_${i}`);
      const answer = str(form, `faq_a_${i}`);
      if (question && answer) faq.push({ q: question, a: answer });
    }
    await saveSettings({
      storeName: str(form, "storeName", "Digital Drops"),
      tagline: str(form, "tagline"),
      announcement: str(form, "announcement"),
      announcementEnabled: form.get("announcementEnabled") === "on",
      heroEyebrow: str(form, "heroEyebrow"),
      heroHeadline: str(form, "heroHeadline"),
      heroSub: str(form, "heroSub"),
      heroPrimaryCta: str(form, "heroPrimaryCta"),
      heroSecondaryCta: str(form, "heroSecondaryCta"),
      marquee: str(form, "marquee"),
      footerNote: str(form, "footerNote"),
      freeMonthlyGift: str(form, "freeMonthlyGift"),
      faq: faq.length ? faq : (await getSettings()).faq,
    });
    await audit(admin.email, "content.updated", "Homepage & FAQ copy");
    revalidatePath("/");
    revalidatePath("/contact");
    return { ok: true, message: "Content updated — live now." };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}

/* ------------------------------- settings --------------------------- */
export async function saveStoreSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireOwner();
  try {
    await assertCsrf(str(form, "csrf"));
    await saveSettings({
      storeName: str(form, "storeName", "Digital Drops"),
      currency: str(form, "currency", "USD").toUpperCase(),
      currencySymbol: str(form, "currencySymbol", "$"),
      supportEmail: str(form, "supportEmail"),
      taxPercent: Math.max(0, Math.min(30, num(form, "taxPercent", 0))),
    });
    await audit(admin.email, "settings.updated", "Store settings");
    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { ok: true, message: "Settings saved." };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}

/* ------------------------------- messages --------------------------- */
export async function resolveMessage(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  await q("UPDATE messages SET handled = TRUE WHERE id = ?", [str(form, "id")]);
  await audit(admin.email, "message.handled", str(form, "id"));
  revalidatePath("/admin/messages");
}

/* -------------------------------- orders ---------------------------- */
export async function resendDownloadEmail(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const orderId = str(form, "id");
  const { getProduct, orderNumber, createDownloadToken } = await import("@/lib/store");
  const { sendOrderEmail } = await import("@/lib/email");
  const { money } = await import("@/lib/money");
  const settings = await getSettings();

  const order = await one<any>("SELECT * FROM orders WHERE id = ?", [orderId]);
  if (!order) return;
  const items = await q<any>("SELECT * FROM order_items WHERE order_id = ?", [orderId]);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const links = [];
  for (const item of items.rows) {
    const product = await getProduct(item.product_id);
    if (!product) continue;
    const token = await createDownloadToken(orderId, item.product_id, 24 * 30);
    links.push({ title: item.title, url: `${origin}/api/download/${token}`, price: money(item.price_cents, settings.currencySymbol) });
  }
  await sendOrderEmail({
    to: order.email,
    name: order.name,
    orderNumber: order.number ?? orderNumber(),
    items: links,
    total: money(order.total_cents, settings.currencySymbol),
  });
  await audit(admin.email, "order.email_resent", order.email);
  revalidatePath("/admin/orders");
}

export async function refundOrder(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const id = str(form, "id");
  const order = await one<any>("SELECT * FROM orders WHERE id = ?", [id]);
  if (!order) return;

  if (process.env.STRIPE_SECRET_KEY && order.payment_ref?.startsWith("cs_")) {
    try {
      const { default: Stripe } = await import("stripe");
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      await stripe.refunds.create({ payment_intent: order.payment_ref });
    } catch (error) {
      console.error("[admin:refund]", error);
    }
  }
  await q("UPDATE orders SET status = 'refunded' WHERE id = ?", [id]);
  await audit(admin.email, "order.refunded", `${order.number} · ${order.email}`);
  revalidatePath("/admin/orders");
}

export async function signOutAdmin() {
  const admin = await getAdmin();
  await endAdminSession();
  if (admin) await audit(admin.email, "admin.signed_out", "");
  redirect("/admin/login");
}

/* ----------------------------- categories ----------------------------- */
export async function saveCategory(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  try {
    await assertCsrf(str(form, "csrf"));
    const originalSlug = str(form, "originalSlug");
    const name = str(form, "name");
    if (name.length < 2) return { ok: false, message: "Category name must be at least 2 characters." };
    const slug = slugify(str(form, "slug") || name);
    if (!slug) return { ok: false, message: "Invalid category slug." };
    const tagline = str(form, "tagline");
    const sortOrder = Math.round(num(form, "sortOrder", 0));

    if (originalSlug) {
      await q(
        "UPDATE categories SET slug = ?, name = ?, tagline = ?, sort_order = ? WHERE slug = ?",
        [slug, name, tagline, sortOrder, originalSlug]
      );
      if (originalSlug !== slug) {
        await q("UPDATE products SET category = ? WHERE category = ?", [slug, originalSlug]);
      }
      await audit(admin.email, "category.updated", `${name} (${slug})`);
    } else {
      const existing = await one("SELECT slug FROM categories WHERE slug = ?", [slug]);
      if (existing) return { ok: false, message: `A category with slug "${slug}" already exists.` };
      await q(
        "INSERT INTO categories (slug, name, tagline, sort_order) VALUES (?, ?, ?, ?)",
        [slug, name, tagline, sortOrder]
      );
      await audit(admin.email, "category.created", `${name} (${slug})`);
    }

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/categories");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { ok: true, message: originalSlug ? "Category updated." : "Category added." };
  } catch (err: any) {
    return { ok: false, message: err?.message || "Could not save category." };
  }
}

export async function deleteCategory(form: FormData) {
  const admin = await requireAdmin();
  await assertCsrf(str(form, "csrf"));
  const slug = str(form, "slug");
  if (!slug) return;
  await q("DELETE FROM categories WHERE slug = ?", [slug]);
  await audit(admin.email, "category.deleted", slug);
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}
