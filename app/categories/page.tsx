import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getCategories, getProducts } from "@/lib/store";
import { CoverArt } from "@/components/CoverArt";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse Digital Drops by category: ebooks, templates, presets, courses, printables and design assets.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);

  return (
    <>
      <PageHeader
        eyebrow="Browse"
        title="Find your shelf"
        description="Six categories, each with a small number of carefully made products. No filler, no endless scroll."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Categories" }]}
      />
      <section className="container-drops py-10 sm:py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {categories.map((category) => {
            const items = products.filter((p) => p.category === category.slug);
            const cover = items[0];
            return (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-mist bg-white card-hover sm:flex-row"
              >
                <div className="aspect-[16/10] w-full overflow-hidden sm:aspect-auto sm:w-2/5">
                  {cover ? (
                    <CoverArt product={cover} size="wide" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-royal to-aqua" />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-xl font-bold text-navy">{category.name}</h2>
                      <ArrowUpRight size={18} className="mt-1 text-slate-300 transition group-hover:text-royal" />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{category.tagline}</p>
                  </div>
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-royal/70">
                    {items.length} {items.length === 1 ? "product" : "products"} · from{" "}
                    {items.length ? `$${(Math.min(...items.map((i) => i.price_cents)) / 100).toFixed(2)}` : "—"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
