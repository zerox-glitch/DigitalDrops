import { requireAdmin, csrfToken } from "@/lib/admin";
import { q } from "@/lib/db";
import { CategoryManager, type AdminCategory } from "@/components/admin/CategoryManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const [csrf, { rows }] = await Promise.all([
    csrfToken(),
    q<AdminCategory>("SELECT slug, name, tagline, sort_order FROM categories ORDER BY sort_order ASC, name ASC"),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Categories</h2>
        <p className="text-[12px] text-slate-500">
          Add new digital book categories, edit taglines, or reorder shelves shown across the storefront.
        </p>
      </div>
      <CategoryManager categories={rows} csrf={csrf} />
    </div>
  );
}
