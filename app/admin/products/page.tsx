import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { requireAdmin, csrfToken } from "@/lib/admin";
import { q } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";
import { deleteProduct, toggleFeatured, togglePublished } from "@/app/admin/actions";
import { Badge, Panel } from "@/components/admin/ui";
import { CoverArt } from "@/components/CoverArt";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  await requireAdmin();
  const [csrf, settings] = await Promise.all([csrfToken(), getSettings()]);
  const { rows } = await q<any>(
    "SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON c.slug = p.category ORDER BY p.created_at DESC"
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-navy">Products</h2>
          <p className="text-[12px] text-slate-500">{rows.length} products · publish, feature or edit anything here.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary !py-2.5 !text-[12.5px]">
          <Plus size={14} /> New product
        </Link>
      </div>

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-mist text-[10.5px] uppercase tracking-wide text-slate-400">
                <th className="pb-2">Product</th>
                <th className="pb-2">Category</th>
                <th className="pb-2">Price</th>
                <th className="pb-2">Sales</th>
                <th className="pb-2">Status</th>
                <th className="pb-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {rows.map((product) => (
                <tr key={product.id} className="align-middle">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg">
                        <CoverArt product={{ title: product.title, category: product.category, cover: product.cover, art_seed: product.art_seed, file_format: product.file_format }} size="thumb" />
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${product.id}`} className="block truncate font-semibold text-navy hover:text-royal">
                          {product.title}
                        </Link>
                        <span className="block truncate text-[10.5px] text-slate-400">
                          {product.file_name || "sample PDF"} · {product.file_format}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-slate-600">{product.category_name ?? product.category}</td>
                  <td className="py-3 font-semibold text-navy">
                    {money(product.price_cents, settings.currencySymbol)}
                    {product.compare_at_cents > product.price_cents && (
                      <span className="ml-1 text-[10px] text-slate-400 line-through">
                        {money(product.compare_at_cents, settings.currencySymbol)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-slate-600">{product.sales}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      <Badge tone={product.published ? "green" : "slate"}>{product.published ? "Live" : "Draft"}</Badge>
                      {product.featured && <Badge tone="blue">Featured</Badge>}
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <form action={toggleFeatured}>
                        <input type="hidden" name="csrf" value={csrf} />
                        <input type="hidden" name="id" value={product.id} />
                        <button
                          aria-label="Toggle homepage feature"
                          title="Toggle homepage feature"
                          className={`grid size-8 place-items-center rounded-lg border transition ${
                            product.featured ? "border-amber-200 bg-amber-50 text-amber-500" : "border-mist text-slate-400 hover:text-amber-500"
                          }`}
                        >
                          <Star size={13} fill={product.featured ? "currentColor" : "none"} />
                        </button>
                      </form>
                      <form action={togglePublished}>
                        <input type="hidden" name="csrf" value={csrf} />
                        <input type="hidden" name="id" value={product.id} />
                        <button className="rounded-lg border border-mist px-2.5 py-1.5 text-[10.5px] font-semibold text-slate-600 transition hover:border-sky hover:text-royal">
                          {product.published ? "Unpublish" : "Publish"}
                        </button>
                      </form>
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="rounded-lg border border-mist px-2.5 py-1.5 text-[10.5px] font-semibold text-royal transition hover:border-royal"
                      >
                        Edit
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="csrf" value={csrf} />
                        <input type="hidden" name="id" value={product.id} />
                        <button className="rounded-lg border border-rose-100 px-2.5 py-1.5 text-[10.5px] font-semibold text-rose-500 transition hover:bg-rose-50">
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
