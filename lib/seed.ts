import { q, one, newId } from "./db";

export const DEFAULT_SETTINGS = {
  storeName: "Digital Drops",
  tagline: "Great digital products, delivered drop by drop.",
  currency: "USD",
  currencySymbol: "$",
  supportEmail: "hello@digitaldrops.store",
  announcement: "Instant delivery · Lifetime access · 30-day guarantee",
  announcementEnabled: true,
  heroEyebrow: "The drop is in",
  heroHeadline: "Premium digital products. Delivered in a drop.",
  heroSub:
    "Thoughtfully made ebooks, templates and toolkits for creators who care about the details. Buy once, download instantly, keep forever.",
  heroPrimaryCta: "Shop the collection",
  heroSecondaryCta: "Browse categories",
  marquee:
    "Instant delivery · Secure checkout · Lifetime updates · Designed in-house · Loved by 10,000+ creators ·",
  footerNote: "Digital Drops — independent studio, est. 2024",
  stripeEnabled: false,
  taxPercent: 0,
  freeMonthlyGift: "A free product in your inbox every month. No noise, just good work.",
  faq: [
    {
      q: "How do I get my files after purchase?",
      a: "The moment your payment clears, your download links unlock on the confirmation screen and in your library. We also email a permanent copy of the links.",
    },
    {
      q: "What format are the products in?",
      a: "Most of the catalogue is high-resolution PDF, ready for print or tablet. Templates ship as PDF plus an editable source file, and courses include a PDF workbook with video links.",
    },
    {
      q: "Can I re-download later?",
      a: "Yes. Sign in, open your library, and every file you own is there. Download links refresh automatically so they never expire on you.",
    },
    {
      q: "What is the licence?",
      a: "A single personal licence covers unlimited personal use. Team and commercial licences are available on request — just message us with the product name.",
    },
    {
      q: "Do you offer refunds?",
      a: "If a file is broken, the wrong product, or not what was described, write to us within 30 days and we will put it right or refund you. Change-of-mind refunds on downloaded files are handled case by case.",
    },
    {
      q: "Which payment methods do you take?",
      a: "All major cards, Apple Pay and Google Pay through our payment provider. Prices are shown in US dollars and your bank converts at checkout if needed.",
    },
  ],
};

const CATEGORIES = [
  { slug: "ebooks", name: "Ebooks", tagline: "Deep reads, beautifully set", sort: 1 },
  { slug: "templates", name: "Templates", tagline: "Systems that do the thinking", sort: 2 },
  { slug: "presets", name: "Presets", tagline: "Colour, in one click", sort: 3 },
  { slug: "courses", name: "Courses", tagline: "Learn it properly", sort: 4 },
  { slug: "printables", name: "Printables", tagline: "Paper that feels expensive", sort: 5 },
  { slug: "design-assets", name: "Design Assets", tagline: "Kits for people who make things", sort: 6 },
];

type SeedProduct = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  price: number;
  compareAt?: number;
  rating: number;
  ratingCount: number;
  sales: number;
  badge?: string;
  featured?: boolean;
  pages: number;
  format?: string;
  seed: number;
  colors: [string, string, string];
  description: string;
  included: string[];
};

const PRODUCTS: SeedProduct[] = [
  {
    slug: "the-quiet-launch-playbook",
    title: "The Quiet Launch Playbook",
    subtitle: "A 90-page guide to launching without the noise",
    category: "ebooks",
    price: 2400,
    compareAt: 4800,
    rating: 4.9,
    ratingCount: 214,
    sales: 1840,
    badge: "Bestseller",
    featured: true,
    pages: 92,
    seed: 3,
    colors: ["#1D4ED8", "#22D3EE", "#06182E"],
    description:
      "Most launches are loud and forgettable. This playbook is the calm alternative: a step-by-step system for introducing a product to the right people, in the right order, without posting yourself into exhaustion. Written from twelve real launches and eight years of shipping small products.\n\nInside you will find the pre-launch calendar, the three emails that do most of the work, and a page-by-page walkthrough of a landing page that converts at 9%.",
    included: [
      "92-page PDF, print-ready and tablet-optimised",
      "Launch calendar spreadsheet",
      "Three copy-and-paste email templates",
      "Lifetime updates to every new edition",
    ],
  },
  {
    slug: "deep-work-notebook",
    title: "The Deep Work Notebook",
    subtitle: "A structured PDF journal for four-hour focus blocks",
    category: "printables",
    price: 1200,
    rating: 4.8,
    ratingCount: 168,
    sales: 1320,
    featured: true,
    pages: 48,
    seed: 7,
    colors: ["#0A2540", "#2563EB", "#22D3EE"],
    description:
      "A deceptively simple journal. Each spread gives you one intention, one timer block, and one honest line at the end of the day. Print it, bind it, or use it on a tablet with a stylus.\n\nDesigned on a strict 12-column grid so your notes stay legible and your pages look good in a photo.",
    included: [
      "48-page print-ready PDF (A4 + US Letter)",
      "Hyperlinked tablet edition",
      "Quarterly review spreads",
      "A minimal cover you can swap out",
    ],
  },
  {
    slug: "studio-finance-kit",
    title: "Studio Finance Kit",
    subtitle: "Freelance money, finally in one place",
    category: "templates",
    price: 3900,
    compareAt: 6500,
    rating: 4.9,
    ratingCount: 96,
    sales: 640,
    badge: "50% Off",
    featured: true,
    pages: 26,
    seed: 11,
    colors: ["#2563EB", "#38BDF8", "#0A2540"],
    description:
      "A finance system built for people who sell their taste. Track invoices, tax set-asides, and the real hourly rate of every project — without opening a spreadsheet that makes you feel bad.\n\nIncludes a one-page dashboard, a project profitability sheet, and a quarterly tax worksheet with the maths already wired.",
    included: [
      "PDF walkthrough with every formula explained",
      "Editable spreadsheet template",
      "Invoice and proposal layouts",
      "Quarterly tax worksheet",
    ],
  },
  {
    slug: "coastal-light-presets",
    title: "Coastal Light Presets",
    subtitle: "Twelve presets for salt air and hard sun",
    category: "presets",
    price: 2900,
    rating: 4.7,
    ratingCount: 142,
    sales: 980,
    featured: true,
    pages: 12,
    format: "XMP + PDF",
    seed: 5,
    colors: ["#22D3EE", "#38BDF8", "#06182E"],
    description:
      "Built on the California coast over two summers. Skin stays honest, blues stay deep, and highlights roll off instead of clipping. Works in Lightroom Classic, Lightroom CC and mobile.\n\nA 12-page PDF guide explains which preset suits which light, plus how to tune each one for your own camera.",
    included: [
      "12 XMP presets",
      "Mobile DNG versions",
      "12-page usage guide",
      "Before-and-after reference sheet",
    ],
  },
  {
    slug: "type-at-home",
    title: "Type At Home",
    subtitle: "A short course in setting type that looks intentional",
    category: "courses",
    price: 8900,
    compareAt: 12000,
    rating: 5,
    ratingCount: 61,
    sales: 310,
    badge: "New",
    featured: true,
    pages: 64,
    seed: 13,
    colors: ["#1D4ED8", "#22D3EE", "#E0F2FE"],
    description:
      "Six lessons, two hours of video, one very good workbook. By the end you will be able to look at a page and know exactly why it works — then fix the ones that don't.\n\nNo software dogma. The principles work in Figma, InDesign, Word or on a whiteboard.",
    included: [
      "64-page workbook PDF",
      "6 video lessons (streaming links inside)",
      "Two editable layout exercises",
      "A private Q&A thread with the studio",
    ],
  },
  {
    slug: "the-drop-ui-kit",
    title: "The Drop UI Kit",
    subtitle: "A fluid component kit for product builders",
    category: "design-assets",
    price: 4900,
    rating: 4.8,
    ratingCount: 87,
    sales: 520,
    featured: true,
    pages: 140,
    format: "PDF + FIG",
    seed: 17,
    colors: ["#38BDF8", "#2563EB", "#06182E"],
    description:
      "Every component you need to ship a clean marketing site and dashboard, drawn with water-smooth radii and a single blue scale. Includes light and dark themes, plus a token sheet that maps every colour to a variable.\n\nDelivered as a PDF design spec and an editable Figma library.",
    included: [
      "140-page design spec PDF",
      "Figma library with variables",
      "Colour + type token sheet",
      "Commercial licence for client work",
    ],
  },
  {
    slug: "the-slow-internet-essay",
    title: "The Slow Internet",
    subtitle: "An essay on building a calmer online life",
    category: "ebooks",
    price: 900,
    rating: 4.6,
    ratingCount: 74,
    sales: 1120,
    pages: 34,
    seed: 19,
    colors: ["#0A2540", "#1D4ED8", "#38BDF8"],
    description:
      "Thirty-four pages on what happens when you stop optimising for reach and start optimising for attention that lasts. Part essay, part field notes, entirely free of growth tactics.\n\nA good read for a train journey, which is how it was written.",
    included: ["34-page PDF", "Reading list with 22 links", "Plain-text edition for e-readers"],
  },
  {
    slug: "weekly-reset-planner",
    title: "The Weekly Reset Planner",
    subtitle: "Sunday, forty minutes, a clear week",
    category: "printables",
    price: 800,
    rating: 4.9,
    ratingCount: 231,
    sales: 2410,
    pages: 18,
    seed: 23,
    colors: ["#22D3EE", "#2563EB", "#0A2540"],
    description:
      "Eight pages you reuse forever: a weekly map, a priorities list that caps at three, and a small gratitude corner that never feels cheesy.\n\nPrint double-sided on a single sheet, or duplicate the hyperlinked tablet version indefinitely.",
    included: [
      "18-page PDF (A4 + US Letter)",
      "Hyperlinked tablet planner",
      "Wallpaper pack",
      "Print settings guide",
    ],
  },
  {
    slug: "email-that-people-read",
    title: "Email That People Read",
    subtitle: "A 40-page field guide to writing newsletters",
    category: "ebooks",
    price: 1900,
    rating: 4.7,
    ratingCount: 118,
    sales: 870,
    badge: "New",
    pages: 41,
    seed: 29,
    colors: ["#2563EB", "#22D3EE", "#0A2540"],
    description:
      "The structure of a welcome email, the three sentences that earn the second issue, and why subject lines are the least important part. Written after sending 400 issues to a list that never grew faster than 30 a day.",
    included: [
      "41-page PDF",
      "12 annotated real examples",
      "Welcome sequence outline",
      "Subject line swipe file",
    ],
  },
  {
    slug: "brand-basics-workbook",
    title: "Brand Basics Workbook",
    subtitle: "Find your voice before you pick a font",
    category: "templates",
    price: 3400,
    rating: 4.6,
    ratingCount: 53,
    sales: 290,
    pages: 32,
    seed: 31,
    colors: ["#38BDF8", "#1D4ED8", "#E0F2FE"],
    description:
      "A fill-in PDF that walks you from vague feelings to a usable brand system: five words, a value ladder, and two content pillars you can actually keep up with.\n\nEighty percent of the work is answering questions, which is the point.",
    included: [
      "32-page fillable PDF",
      "Brand one-pager template",
      "Voice and tone worksheet",
      "Two example brands, fully filled in",
    ],
  },
  {
    slug: "light-and-water-preset-pack",
    title: "Light & Water",
    subtitle: "Nine soft-blue presets for portraiture",
    category: "presets",
    price: 2200,
    compareAt: 3600,
    rating: 4.5,
    ratingCount: 44,
    sales: 210,
    pages: 9,
    format: "XMP + PDF",
    seed: 37,
    colors: ["#22D3EE", "#38BDF8", "#1D4ED8"],
    description:
      "Nine presets for window light and overcast days, tuned so skin stays warm while the shadows drift blue. Gentle enough to use on a whole wedding gallery.",
    included: ["9 XMP presets", "Mobile DNG versions", "Colour reference PDF"],
  },
  {
    slug: "the-print-shop-starter",
    title: "The Print Shop Starter",
    subtitle: "Sell your first printable in a weekend",
    category: "courses",
    price: 5900,
    rating: 4.8,
    ratingCount: 39,
    sales: 180,
    pages: 56,
    seed: 41,
    colors: ["#0A2540", "#22D3EE", "#38BDF8"],
    description:
      "Everything between an idea and a first sale: what to make, how to price it, how to photograph a PDF so people understand it, and the exact file checklist that stops refunds.\n\nThree video lessons, a 56-page workbook, and a launch checklist you can tick through in one sitting.",
    included: [
      "56-page workbook PDF",
      "3 video lessons",
      "Launch checklist",
      "Print file prep guide",
    ],
  },
];

const REVIEW_SEEDS = [
  { name: "Maya R.", rating: 5, body: "Genuinely useful and beautifully made. I printed it the same day it arrived and it's still on my desk." },
  { name: "Daniel K.", rating: 5, body: "The little details sold me — hyperlinks, print sizes, a plain-text version. Someone actually thought about using this." },
  { name: "Priya S.", rating: 4, body: "Clear, calm writing with no filler. Would happily pay more for it." },
  { name: "Tom W.", rating: 5, body: "Downloaded instantly, worked on my tablet without any fuss. Exactly what I needed." },
  { name: "Lena M.", rating: 5, body: "I've bought a lot of PDFs that look nice and say nothing. This one says something." },
  { name: "Aaron B.", rating: 4, body: "Very good value. I'd love a few more worked examples, but the framework alone was worth it." },
];

const g = globalThis as unknown as { __dropsSeeded?: boolean };

export async function seedIfEmpty() {
  if (g.__dropsSeeded) return;
  const existing = await one<{ count: string }>("SELECT COUNT(*)::text AS count FROM products");
  if (existing && Number(existing.count) > 0) {
    await ensureSettings();
    g.__dropsSeeded = true;
    return;
  }

  for (const c of CATEGORIES) {
    await q(
      `INSERT INTO categories (slug, name, tagline, art, sort) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.name, c.tagline, JSON.stringify({ seed: c.sort * 7 }), c.sort]
    );
  }

  for (const [i, p] of PRODUCTS.entries()) {
    const id = newId("prd");
    const createdAt = new Date(Date.now() - (PRODUCTS.length - i) * 36e5 * 26).toISOString();
    await q(
      `INSERT INTO products
        (id, slug, title, subtitle, description, included, category, price_cents, compare_at_cents,
         cover, file_name, file_size, file_format, page_count, badge, featured, published,
         rating, rating_count, sales, art_seed, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        id,
        p.slug,
        p.title,
        p.subtitle,
        p.description,
        JSON.stringify(p.included),
        p.category,
        p.price,
        p.compareAt ?? 0,
        JSON.stringify({ colors: p.colors, seed: p.seed }),
        `${p.slug}.pdf`,
        1_150_000 + p.pages * 41_000,
        p.format ?? "PDF",
        p.pages,
        p.badge ?? "",
        p.featured ?? false,
        true,
        p.rating,
        p.ratingCount,
        p.sales,
        p.seed,
        createdAt,
        createdAt,
      ]
    );

    for (let r = 0; r < 4; r++) {
      const rev = REVIEW_SEEDS[(i + r * 2) % REVIEW_SEEDS.length];
      await q(
        `INSERT INTO reviews (id, product_id, user_id, name, rating, body, verified, approved, created_at)
         VALUES (?, ?, NULL, ?, ?, ?, ?, TRUE, ?)`,
        [
          newId("rev"),
          id,
          rev.name,
          rev.rating,
          rev.body,
          r % 2 === 0,
          new Date(Date.now() - (r + 1) * 86_400_000 * 3).toISOString(),
        ]
      );
    }
  }

  for (const c of [
    { code: "DROP10", type: "percent", value: 10, max: 0 },
    { code: "FIRSTDROP", type: "percent", value: 15, max: 500 },
    { code: "TAKE5", type: "fixed", value: 500, max: 0 },
  ]) {
    await q(
      `INSERT INTO coupons (code, type, value, max_uses, active) VALUES (?,?,?,?,TRUE)
       ON CONFLICT (code) DO NOTHING`,
      [c.code.toLowerCase(), c.type, c.value, c.max]
    );
  }

  await ensureSettings();
  g.__dropsSeeded = true;
}

export async function ensureSettings() {
  const row = await one<{ key: string }>("SELECT key FROM settings WHERE key = 'content'");
  if (!row) {
    await q("INSERT INTO settings (key, value) VALUES ('content', ?)", [
      JSON.stringify(DEFAULT_SETTINGS),
    ]);
  }
}
