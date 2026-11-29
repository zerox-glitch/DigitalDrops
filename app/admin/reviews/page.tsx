import { requireAdmin, csrfToken } from "@/lib/admin";
import { q } from "@/lib/db";
import { deleteReview, moderateReview } from "@/app/admin/actions";
import { Badge, Panel } from "@/components/admin/ui";
import { Stars } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function AdminReviews() {
  await requireAdmin();
  const [reviews, csrf] = await Promise.all([
    q<any>(
      `SELECT r.*, p.title AS product_title FROM reviews r
       LEFT JOIN products p ON p.id = r.product_id
       ORDER BY r.created_at DESC LIMIT 200`
    ),
    csrfToken(),
  ]);

  const hidden = reviews.rows.filter((r) => !r.approved).length;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Reviews</h2>
        <p className="text-[12px] text-slate-500">
          {reviews.rows.length} reviews · {hidden} hidden. Hiding a review recalculates the product rating.
        </p>
      </div>

      <Panel>
        <ul className="divide-y divide-mist">
          {reviews.rows.map((review) => (
            <li key={review.id} className="flex flex-wrap items-start gap-3 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-royal to-sky text-[11px] font-bold text-white">
                {review.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[12.5px] font-semibold text-navy">
                  {review.name}
                  <Stars rating={review.rating} size={10} />
                  {review.verified && <Badge tone="blue">Verified</Badge>}
                  {!review.approved && <Badge tone="rose">Hidden</Badge>}
                </p>
                <p className="mt-0.5 text-[10.5px] text-slate-400">{review.product_title ?? "Deleted product"}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{review.body}</p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <form action={moderateReview}>
                  <input type="hidden" name="csrf" value={csrf} />
                  <input type="hidden" name="id" value={review.id} />
                  <button className="rounded-lg border border-mist px-2.5 py-1.5 text-[10.5px] font-semibold text-royal transition hover:border-royal">
                    {review.approved ? "Hide" : "Approve"}
                  </button>
                </form>
                <form action={deleteReview}>
                  <input type="hidden" name="csrf" value={csrf} />
                  <input type="hidden" name="id" value={review.id} />
                  <button className="rounded-lg border border-rose-100 px-2.5 py-1.5 text-[10.5px] font-semibold text-rose-500 transition hover:bg-rose-50">
                    Delete
                  </button>
                </form>
              </div>
            </li>
          ))}
          {reviews.rows.length === 0 && <li className="py-6 text-center text-[12px] text-slate-400">No reviews yet.</li>}
        </ul>
      </Panel>
    </div>
  );
}
