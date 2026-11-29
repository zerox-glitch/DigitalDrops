import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Download, FileText, Layers, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { CoverArt } from "@/components/CoverArt";
import { ProductCard, Stars } from "@/components/ProductCard";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ReviewsSection } from "@/components/product/Rating";
import { getProduct, getProducts, getReviews } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { getSessionUser } from "@/lib/auth";
import { formatBytes } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.title,
    description: product.subtitle || product.description.slice(0, 150),
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      title: product.title,
      description: product.subtitle,
      type: "website",
      url: `/shop/${product.slug}`,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings, user] = await Promise.all([getProduct(slug), getSettings(), getSessionUser()]);
  if (!product || !product.published) notFound();

  const [reviews, related] = await Promise.all([
    getReviews(product.id),
    getProducts({ category: product.category, limit: 4 }),
  ]);
  const relatedFiltered = related.filter((p) => p.id !== product.id).slice(0, 3);
  const onSale = product.compare_at_cents > product.price_cents;
  const paragraphs = product.description.split("\n").filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.subtitle,
    category: product.category_name,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: Number(product.rating).toFixed(1),
      reviewCount: product.rating_count,
    },
    offers: {
      "@type": "Offer",
      price: (product.price_cents / 100).toFixed(2),
      priceCurrency: settings.currency,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-mist bg-mist/40">
        <nav aria-label="Breadcrumb" className="container-drops flex flex-wrap items-center gap-2 py-3 text-[11px] text-slate-500">
          <Link href="/" className="hover:text-royal">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-royal">Shop</Link>
          <span>/</span>
          <Link href={`/categories/${product.category}`} className="hover:text-royal">
            {product.category_name ?? product.category}
          </Link>
          <span>/</span>
          <span className="text-navy">{product.title}</span>
        </nav>
      </div>

      <section className="container-drops grid gap-10 py-8 lg:grid-cols-[1.05fr_.95fr] lg:py-12">
        <div className="space-y-3">
          <div className="aspect-[4/3] overflow-hidden rounded-[26px] border border-mist shadow-[0_30px_60px_-40px_rgba(6,24,46,.5)]">
            <CoverArt product={product} size="hero" />
          </div>
          <div className="grid grid-cols-3 gap-3" aria-label="Preview thumbnails">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-[4/3] overflow-hidden rounded-xl border border-mist opacity-90">
                <CoverArt
                  product={{ ...product, cover: { ...product.cover, seed: (product.cover.seed ?? 1) + i * 7 } }}
                  size="thumb"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/categories/${product.category}`}
              className="rounded-full bg-mist px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-royal"
            >
              {product.category_name ?? product.category}
            </Link>
            {product.badge && (
              <span className="rounded-full bg-sky px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-navy">
                {product.badge}
              </span>
            )}
            {onSale && (
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-rose-500">
                Save {Math.round((1 - product.price_cents / product.compare_at_cents) * 100)}%
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-[clamp(1.7rem,3.6vw,2.6rem)] font-extrabold text-navy">
            {product.title}
          </h1>
          <p className="mt-2 text-[15px] text-slate-500">{product.subtitle}</p>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <Stars rating={Number(product.rating)} />
            <span className="text-slate-500">
              {Number(product.rating).toFixed(1)} · {product.rating_count} reviews
            </span>
            <a href="#reviews" className="text-xs font-semibold text-royal hover:underline">
              Read them
            </a>
            <span className="text-slate-300">|</span>
            <span className="text-xs text-slate-500">{product.sales.toLocaleString()} sold</span>
          </div>

          <div className="mt-5 flex items-end gap-3">
            <span className="font-display text-3xl font-extrabold text-navy">
              {settings.currencySymbol}
              {(product.price_cents / 100).toFixed(2)}
            </span>
            {onSale && (
              <span className="pb-1 text-base text-slate-400 line-through">
                {settings.currencySymbol}
                {(product.compare_at_cents / 100).toFixed(2)}
              </span>
            )}
            <span className="pb-1 text-[11px] font-semibold uppercase tracking-wide text-aqua">One-time payment</span>
          </div>

          <div className="prose-drop mt-5 text-[14px]">
            {paragraphs.slice(0, 2).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-mist bg-mist/30 p-4">
            <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
              <Sparkles size={12} className="text-royal" /> What&apos;s included
            </h2>
            <ul className="mt-3 space-y-2">
              {(product.included.length ? product.included : ["The complete product file"]).map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13.5px] text-slate-700">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-aqua/20 text-ocean">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-[12px] sm:grid-cols-4">
            {[
              { icon: FileText, label: "Format", value: product.file_format || "PDF" },
              { icon: Layers, label: "Pages", value: product.page_count ? `${product.page_count}` : "—" },
              { icon: Download, label: "File size", value: product.file_path ? formatBytes(product.file_size) : `~${Math.round(product.file_size / 1024)} KB` },
              { icon: Zap, label: "Delivery", value: "Instant" },
            ].map((meta) => (
              <div key={meta.label} className="rounded-xl border border-mist bg-white p-3">
                <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  <meta.icon size={11} /> {meta.label}
                </dt>
                <dd className="mt-1 font-semibold text-navy">{meta.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5">
            <ProductPurchase product={product} loggedIn={!!user} />
          </div>

          <p className="mt-3 flex items-start gap-2 rounded-xl bg-white p-3 text-[11.5px] leading-relaxed text-slate-500">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-royal" />
            Digital product — quantity is always 1. Your download links unlock the moment payment clears and stay valid
            for 30 days, then refill from your library any time.
          </p>
        </div>
      </section>

      <section className="border-y border-mist bg-white py-10">
        <div className="container-drops prose-drop max-w-3xl">
          <h2 className="mb-4 font-display text-xl font-bold text-navy">About this product</h2>
          {paragraphs.slice(2).length ? (
            paragraphs.slice(2).map((p, i) => <p key={i}>{p}</p>)
          ) : (
            <p>
              Made in-house and tested on real projects before it shipped. If anything is unclear, message us and a
              person will reply — usually the same day.
            </p>
          )}
        </div>
      </section>

      <section className="container-drops py-12">
        <ReviewsSection
          productId={product.id}
          reviews={reviews as any}
          loggedIn={!!user}
          rating={Number(product.rating)}
        />
      </section>

      {relatedFiltered.length > 0 && (
        <section className="bg-mist/40 py-12">
          <div className="container-drops">
            <h2 className="font-display text-2xl font-bold text-navy">You might also like</h2>
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {relatedFiltered.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} currencySymbol={settings.currencySymbol} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
