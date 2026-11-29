import { notFound } from "next/navigation";
import { requireAdmin, csrfToken } from "@/lib/admin";
import { getCategories, getProduct } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories, settings, csrf] = await Promise.all([
    getProduct(id),
    getCategories(),
    getSettings(),
    csrfToken(),
  ]);
  if (!product) notFound();

  return (
    <ProductForm
      product={product}
      categories={categories}
      csrf={csrf}
      currencySymbol={settings.currencySymbol}
    />
  );
}
