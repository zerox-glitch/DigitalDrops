/**
 * End-to-end admin test — drives the real no-JS form protocol (the same path a
 * browser without JavaScript takes), so it exercises auth, CSRF, file upload,
 * publishing and every admin mutation.
 *
 *   ADMIN_COOKIE="dd_admin=..." node test-admin.mjs
 */
const BASE = process.env.BASE ?? "http://localhost:3000";
const CK = process.env.ADMIN_COOKIE ?? "";

function hiddenFields(html, marker) {
  const idx = html.indexOf(marker);
  if (idx === -1) throw new Error(`marker not found: ${marker}`);
  const start = html.lastIndexOf("<form", idx);
  const end = html.indexOf("</form>", idx);
  const chunk = html.slice(start, end);
  const fields = {};
  for (const m of chunk.matchAll(/<(?:input|textarea)[^>]*>/g)) {
    const tag = m[0];
    const name = (tag.match(/name="([^"]*)"/) || [])[1];
    if (!name) continue;
    const value = (tag.match(/value="([^"]*)"/) || [])[1] ?? "";
    fields[name] = value.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
  }
  return fields;
}

async function run(label, page, marker, extra, opts = {}) {
  const html = await (await fetch(BASE + page, { headers: { Cookie: CK } })).text();
  const hidden = hiddenFields(html, marker);
  const form = new FormData();
  for (const [k, v] of Object.entries(hidden)) form.append(k, v);
  for (const [k, v] of Object.entries(extra)) {
    if (v && typeof v === "object" && v.data) {
      form.append(k, new Blob([v.data], { type: v.type }), v.name);
    } else if (typeof v === "string") {
      form.append(k, v);
    }
  }
  const res = await fetch(BASE + page, {
    method: "POST",
    headers: { Cookie: CK, Origin: BASE },
    body: form,
    redirect: "manual",
  });
  const location = res.headers.get("location");
  const text = await res.text();
  const ok = res.status === 200 || res.status === 303 || res.status === 307;
  const errMatch = text.match(/text-rose-600[^>]*>([^<]{4,200})</);
  console.log(
    `${ok ? "PASS" : "FAIL"} ${label} → ${res.status}${location ? ` → ${location}` : ""}${
      errMatch ? ` · ${errMatch[1]}` : ""
    }`
  );
  return { ok, text, hidden };
}

const pdf = new TextEncoder().encode("%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");

await run("save store settings", "/admin/settings", 'name="storeName"', {
  storeName: "Digital Drops",
  currency: "USD",
  currencySymbol: "$",
  supportEmail: "hello@digitaldrops.store",
  taxPercent: "0",
});

await run(
  "create product with PDF upload",
  "/admin/products/new",
  'name="title"',
  {
    title: "Uploaded Sample Pack",
    subtitle: "Created through the admin panel",
    description: "First paragraph of the description.\n\nSecond paragraph with detail.",
    included: "One PDF\nOne bonus page",
    category: "templates",
    price: "19.99",
    compareAt: "29.99",
    badge: "New",
    pages: "12",
    fileFormat: "PDF",
    seed: "8",
    color1: "#1D4ED8",
    color2: "#22D3EE",
    color3: "#06182E",
    published: "on",
    featured: "on",
    file: { data: pdf, type: "application/pdf", name: "sample.pdf" },
  }
);

const search = await (await fetch(BASE + "/api/search?q=Uploaded%20Sample")).json();
const created = search.products?.[0];
console.log(`${created ? "PASS" : "FAIL"} product is searchable → ${created?.title ?? "not found"}`);

if (created) {
  const listing = await (await fetch(BASE + "/admin/products", { headers: { Cookie: CK } })).text();
  const published = listing.includes(created.title);
  console.log(`${published ? "PASS" : "FAIL"} product appears in admin list`);

  const storefront = await fetch(`${BASE}/shop/${created.slug}`);
  console.log(`${storefront.status === 200 ? "PASS" : "FAIL"} product page renders → ${storefront.status}`);
}

await run("save homepage content", "/admin/content", 'name="heroHeadline"', {
  storeName: "Digital Drops",
  tagline: "Great digital products, delivered drop by drop.",
  announcement: "Instant delivery · Lifetime access · 30-day guarantee",
  announcementEnabled: "on",
  heroEyebrow: "The drop is in",
  heroHeadline: "Premium digital products. Delivered in a drop.",
  heroSub: "Thoughtfully made ebooks, templates and toolkits for creators who care about the details.",
  heroPrimaryCta: "Shop the collection",
  heroSecondaryCta: "Browse categories",
  marquee: "Instant delivery · Secure checkout · Lifetime access ·",
  footerNote: "Digital Drops — independent studio, est. 2024",
  freeMonthlyGift: "A free product in your inbox every month.",
  faq_q_0: "How do I get my files after purchase?",
  faq_a_0: "Instantly, on the confirmation screen and by email.",
});

await run("create coupon", "/admin/coupons", 'name="code"', {
  code: "TESTOFF20",
  type: "percent",
  value: "20",
  minSubtotal: "0",
  maxUses: "0",
});

const coupon = await fetch(BASE + "/api/coupon", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ code: "TESTOFF20", subtotal: 2000 }),
}).then((r) => r.json());
console.log(`${coupon.discount === 400 ? "PASS" : "FAIL"} coupon applies 20% → ${JSON.stringify(coupon)}`);

const customer = await fetch(BASE + "/api/auth/signup", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Test Buyer", email: `buyer${Date.now()}@example.com`, password: "password1234" }),
}).then((r) => r.json());
console.log(`${customer.ok ? "PASS" : "FAIL"} customer signup`);
