import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { ShopExplorer } from "@/components/shop/ShopExplorer";
import { getCategories, getProducts } from "@/lib/store";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: `${category.name} — ${category.tagline}. Instant download from Digital Drops.`,
    alternates: { canonical: `/categories/${slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categories, products, settings] = await Promise.all([
    getCategories(),
    getProducts({ category: slug }),
    getSettings(),
  ]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <>
      <PageHeader
        eyebrow={category.tagline}
        title={category.name}
        description={`${products.length} ${products.length === 1 ? "product" : "products"} in this shelf. Every file is delivered instantly and yours to keep.`}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: category.name },
        ]}
      />
      <section className="container-drops py-10 sm:py-14">
        <ShopExplorer
          products={products}
          categories={categories}
          currencySymbol={settings.currencySymbol}
          initialCategory={slug}
          lockCategory
          heading={category.name}
        />
      </section>
    </>
  );
}
