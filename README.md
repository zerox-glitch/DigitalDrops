# Digital Drops

A premium digital-product storefront: animated water-drop brand system, instant delivery, secure downloads, and a fully customisable admin console.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion** (all motion is GPU-friendly CSS + Framer; no extra animation runtime), backed by **Postgres** (Neon or any Postgres) with a zero-config local fallback, **Stripe** Checkout, and **Resend** email.

---

## Quick start (zero config)

```bash
npm install
npm run dev   # http://localhost:3000
```

> Local mode runs PGlite inside the single dev process. If you want `npm run db:setup`, stop the dev server first — or point `DATABASE_URL` at a real Postgres/Neon instance.

No database or API keys needed to look around. If `DATABASE_URL` is not set the app boots a bundled [PGlite](https://pglite.dev) Postgres instance at `./.data/pglite`, creates the schema and seeds 12 products, 6 categories, reviews and coupons automatically.

Then open **`/admin/setup`** to create the first owner account (email, password of 12+ chars, and an authenticator QR code).

---

## Features

**Storefront**
- Animated drop logo (load, idle, hover, ripple + splash), full-screen water-fill loader, click ripples, marquees, scroll reveals, animated counters, cart drawer with spring physics, toasts, skeleton states
- Home, Shop (live search + filters + sorting), per-category pages, product detail with reviews, About, Contact + FAQ, Cart, Checkout, Success, Account (library / orders / wishlist / profile), Terms
- Cart persisted in `localStorage`; wishlist synced to the account when signed in
- Product covers are generated SVG/CSS art (colour + seed per product) — nothing can break
- Fully responsive, keyboard accessible, `prefers-reduced-motion` respected, SEO metadata, sitemap, robots, JSON-LD

**Store engine**
- Orders, order items, coupons (percent/fixed, expiry, usage caps), reviews with verified-purchase badges, wishlists, newsletter, contact messages
- Instant delivery: after payment, signed download tokens are created for the success page, the account library and the confirmation email
- Product files are stored **outside** the public folder (`./uploads`) and are only ever served through expiring `/api/download/<token>` links
- If no file has been uploaded yet, downloads return a generated sample PDF so the flow never dead-ends

**Admin console (`/admin`)**
- One-time owner setup flow with TOTP enrollment (QR + manual key), then the flow disables itself
- TOTP two-factor login, bcrypt password hashing (cost 12), 30-minute idle session expiry, no "remember me", 5-attempt lockout for 15 minutes, uniform error messages, every attempt audited
- Owner vs Admin roles: coupons, content and settings are owner-only (enforced server-side, not just hidden in the UI)
- CSRF protection on every admin form (HMAC of the session token), server-side validation of every input, `X-Frame-Options`/`nosniff`/`Referrer-Policy` headers, `noindex` on all admin routes, middleware redirect for `/admin`
- Products: create/edit/delete, upload PDF/EPUB/ZIP/cover files (max 100MB, type + magic-byte validated), price and sale price, colours + art seed, included list, publish, feature — live cover preview while editing
- Orders (search, item breakdown, resend download email, refund), customers + guest checkouts, coupons, review moderation, contact messages, homepage/FAQ content editor, store settings, audit log, analytics with charts

---

## Environment variables

Copy `.env.example` to `.env.local` and fill in what you have. Everything except `AUTH_SECRET` is optional for local development.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres/Neon connection string. Omit to use the local PGlite fallback. |
| `AUTH_SECRET` | Long random string used to sign CSRF tokens. |
| `STRIPE_SECRET_KEY` | Enables real Stripe Checkout. Without it, checkout runs in direct test mode. |
| `STRIPE_WEBHOOK_SECRET` | Verifies `/api/stripe/webhook` before fulfilling a paid order. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used in emails, sitemap and Stripe redirects. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Transactional email. Without a key, emails are logged and skipped. |
| `UPLOAD_DIR` | Optional absolute path for product files (defaults to `./uploads`). |

### Stripe

1. Add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (test keys) in `.env.local` or in Vercel.
2. Create a webhook endpoint at `https://your-domain.com/api/stripe/webhook` for the `checkout.session.completed` event and copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
3. Checkout now redirects to Stripe; the webhook is what marks an order paid and mints download links. Test with card `4242 4242 4242 4242`.

Without Stripe keys the checkout still works end-to-end in **direct mode** (no card is charged): orders are created, download links unlock immediately and the confirmation email is composed (delivery requires `RESEND_API_KEY`).

### Email

Add `RESEND_API_KEY` and set `EMAIL_FROM` to a verified sender. Order confirmations, newsletter welcomes and contact acknowledgements use one branded blue template. With no key, mail is skipped and logged — nothing breaks.

---

## Creating the first admin account

1. Visit `/admin/setup` (it redirects to `/admin/login` once an owner exists).
2. Enter your name, email and a password of at least 12 characters.
3. Scan the QR code with Google Authenticator, 1Password, Authy, etc., or add the key manually.
4. Enter the current 6-digit code and submit — you are signed in and the setup page is now locked.

Optional: set `ADMIN_EMAIL` / `ADMIN_PASSWORD` and run `npm run db:setup` to seed an owner from env instead.

---

## Database

```bash
npm run db:setup   # create schema + seed sample data (safe to re-run; stop dev first in local mode)
```

- **Local**: PGlite at `./.data/pglite` (git-ignored)
- **Production**: set `DATABASE_URL` (e.g. Neon) and run `npm run db:setup` once, or simply hit any page — the schema and seed run automatically on first request.

The schema lives in `lib/schema.ts`; seed data and default content in `lib/seed.ts`.

---

## Deploying to Vercel

1. Push this repo to GitHub and import it in Vercel (framework preset: **Next.js**, no build overrides needed).
2. Add the environment variables from the table above (at minimum `DATABASE_URL` and `AUTH_SECRET`).
3. Create a Neon Postgres database and paste its pooled connection string into `DATABASE_URL`.
4. **Storage note:** Vercel's filesystem is ephemeral and read-only outside `/tmp`, so uploaded product files will not survive there. For production uploads, point `UPLOAD_DIR` at a mounted volume (e.g. Fly.io, Railway, a VPS) or swap `lib/storage.ts` to write to S3/R2/Supabase Storage — the interface is two functions (`saveProductFile`, `readProductFile`), so it is a drop-in change. Seeded products and the demo sample PDF work everywhere.
5. Deploy, then immediately visit `https://your-domain.com/admin/setup` and create the owner account.

`GET /api/health` returns `{ ok: true }` for uptime checks.

---

## Project structure

```
app/
  (storefront) page.tsx, shop/, categories/, cart/, checkout/, account/, about/, contact/, terms/
  admin/        layout, dashboard, products, orders, customers, coupons, reviews,
                content, settings, analytics, messages, login, setup, actions.ts
  api/          search, products, coupon, checkout, download/[token], auth/*, reviews,
                newsletter, contact, stripe/webhook, health
components/     WaterDrop, Logo, Navbar, Footer, CartDrawer, ProductCard, CoverArt,
                home/, shop/, product/, checkout/, account/, admin/, providers.tsx
lib/            db, schema, seed, settings, auth, admin, totp, store, storage, email, money
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server on `0.0.0.0:3000` |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:setup` | Create schema + seed sample data |
| `npm run typecheck` | TypeScript check |
| `node test-admin.mjs` | End-to-end admin test (see below) |

### Testing the admin

```bash
# sign in at /admin/login in a browser, copy the dd_admin cookie value, then:
ADMIN_COOKIE="dd_admin=…" node test-admin.mjs
```

It drives the real no-JS form protocol: store settings, product creation with a PDF upload, search visibility, homepage content, coupon creation and application, and customer signup.
