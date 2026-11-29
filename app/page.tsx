import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowDown } from "lucide-react";
import { Hero, StatsRow } from "@/components/home/Hero";
import { Benefits, CategoryGrid, FloatingProductStack, HowItWorks, Marquee } from "@/components/home/Sections";
import { ProductCard } from "@/components/ProductCard";
import { Testimonials } from "@/components/Testimonials";
import { Reveal, SectionHeading } from "@/components/providers";
import { MicroDrop } from "@/components/WaterDrop";
import { getCategories, getProducts, getStats } from "@/lib/store";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Drops — Premium digital products, delivered in a drop",
  description:
    "Ebooks, templates, presets and toolkits made with care. Buy once, download instantly, keep forever. Loved by 10,000+ creators.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [products, categories, stats, settings] = await Promise.all([
    getProducts({ limit: 12 }).catch(() => []),
    getCategories().catch(() => []),
    getStats().catch(() => ({ products: 0, customers: 0, rating: 4.9, downloads: 0 })),
    getSettings(),
  ]);

  const featured = products.filter((p) => p.featured).slice(0, 8);
  const showcase = featured.length >= 8 ? featured : products.slice(0, 8);
  const heroProducts = showcase.slice(0, 3);

  return (
    <>
      <Hero
        headline={settings.heroHeadline}
        eyebrow={settings.heroEyebrow}
        sub={settings.heroSub}
        primaryCta={settings.heroPrimaryCta}
        secondaryCta={settings.heroSecondaryCta}
        stats={stats}
        featured={heroProducts}
        currencySymbol={settings.currencySymbol}
      />

      <Marquee items={settings.marquee} />

      <section className="container-drops -mt-8 relative z-10">
        <div className="glass rounded-[26px] p-4 shadow-[0_30px_60px_-40px_rgba(6,24,46,.5)] sm:p-5">
          <StatsRow stats={stats} />
        </div>
      </section>

      <section className="container-drops py-16 sm:py-20" aria-labelledby="featured-heading">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            align="left"
            eyebrow="This week's drop"
            title="The pieces people keep coming back for"
            description="Small batch, made in-house, priced without theatre. Every one includes lifetime updates."
          />
          <Link href="/shop" className="btn btn-ghost">
            View all {products.length} products <ArrowRight size={15} />
          </Link>
        </Reveal>

        {showcase.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-dashed border-sky/40 bg-mist/30 px-6 py-16 text-center">
            <MicroDrop size={26} className="mx-auto" color="#38BDF8" />
            <h3 className="mt-4 font-display text-xl font-bold text-navy">No products available yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Our next digital drop is being prepared. Check back soon for new ebooks, templates, and toolkits.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {showcase.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                index={i}
                currencySymbol={settings.currencySymbol}
              />
            ))}
          </div>
        )}
      </section>

      <section className="bg-mist/40 py-16 sm:py-20" aria-labelledby="categories-heading">
        <div className="container-drops">
          <Reveal>
            <SectionHeading
              eyebrow="Browse"
              title="Six shelves, nothing filler"
              description="Each category holds a handful of products we would use ourselves. If it's on the shelf, it's good."
            />
          </Reveal>
          <div className="mt-9">
            <CategoryGrid categories={categories} />
          </div>
        </div>
      </section>

      <section className="container-drops py-16 sm:py-20" aria-labelledby="how-heading">
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            title="Three steps, about ninety seconds"
            description="No accounts to create, no software to install, no waiting for anything to ship."
          />
        </Reveal>
        <div className="mt-10">
          <HowItWorks />
        </div>
      </section>

      <section className="relative overflow-hidden bg-ocean py-16 text-white sm:py-20" aria-labelledby="why-heading">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 top-0 size-[420px] rounded-full opacity-40 blur-[120px]"
          style={{ background: "radial-gradient(circle, #1D4ED8, transparent 70%)" }}
        />
        <div className="container-drops relative grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading
              align="left"
              tone="light"
              eyebrow="Why Digital Drops"
              title="Built like a product, not a shop"
              description="We treat a $9 PDF with the same care a studio treats a $9,000 identity. That shows in every file."
            />
            <div className="mt-8">
              <Benefits />
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <FloatingProductStack products={products.slice(0, 4)} />
          </Reveal>
        </div>
      </section>

      <section className="container-drops py-16 sm:py-20" aria-labelledby="testimonials-heading">
        <Reveal>
          <SectionHeading
            eyebrow="Kind words"
            title="10,000+ creators, four of them speaking"
            description="Real reviews from real libraries. We show the four-star ones too."
          />
        </Reveal>
        <div className="mt-9">
          <Testimonials />
        </div>
      </section>

      <section className="container-drops pb-20" aria-labelledby="newsletter-heading">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-navy via-ocean to-royal p-8 text-center text-white sm:p-12">
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-0 size-72 -translate-x-1/2 rounded-full bg-sky/25 blur-[90px]" />
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="absolute rounded-full border border-white/10"
                  style={{ width: 160 + i * 90, height: 160 + i * 90, left: "50%", top: "50%", transform: "translate(-50%,-50%)" }}
                />
              ))}
            </div>
            <div className="relative mx-auto max-w-xl">
              <MicroDrop size={22} className="mx-auto" color="#22D3EE" />
              <h2 id="newsletter-heading" className="mt-4 font-display text-[clamp(1.6rem,3.2vw,2.4rem)] font-extrabold">
                One free product, every month
              </h2>
              <p className="mt-3 text-sm text-slate-300">{settings.freeMonthlyGift}</p>
              <form
                action="/contact#newsletter"
                className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row"
              >
                <Link href="/contact#newsletter" className="btn btn-primary flex-1">
                  Join the drop list <ArrowRight size={16} />
                </Link>
                <Link href="/shop" className="btn btn-ghost-light">
                  Shop first
                </Link>
              </form>
              <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <ArrowDown size={12} /> Or scroll to the footer to subscribe in one field
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
