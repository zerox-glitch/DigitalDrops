import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ShopExplorer } from "@/components/shop/ShopExplorer";
import { getCategories, getProducts } from "@/lib/store";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop all digital products",
  description:
    "The full Digital Drops catalogue: ebooks, templates, presets, courses, printables and design assets. Instant download, lifetime access.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, categories, settings] = await Promise.all([
    getProducts(),
    getCategories(),
    getSettings(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="The collection"
        title="Every drop, in one place"
        description="A deliberately small catalogue of digital products. Filter by category, price or rating — everything ships instantly."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Shop" }]}
      />
      <section className="container-drops py-10 sm:py-14">
        <ShopExplorer
          products={products}
          categories={categories}
          currencySymbol={settings.currencySymbol}
        />
      </section>
    </>
  );
}
