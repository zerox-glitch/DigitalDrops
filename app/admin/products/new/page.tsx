import { requireAdmin, csrfToken } from "@/lib/admin";
import { getCategories } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();
  const [csrf, categories, settings] = await Promise.all([csrfToken(), getCategories(), getSettings()]);
  return <ProductForm product={null} categories={categories} csrf={csrf} currencySymbol={settings.currencySymbol} />;
}
