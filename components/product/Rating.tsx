"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BadgeCheck, Star } from "lucide-react";
import { Stars } from "@/components/ProductCard";
import { useShop } from "@/components/providers";

type Review = {
  id: string;
  name: string;
  rating: number;
  body: string;
  verified: boolean;
  created_at: string;
};

export function ReviewsSection({
  productId,
  reviews,
  loggedIn,
  rating,
}: {
  productId: string;
  reviews: Review[];
  loggedIn: boolean;
  rating: number;
}) {
  const router = useRouter();
  const { toast } = useShop();
  const [form, setForm] = useState({ rating: 5, body: "" });
  const [hover, setHover] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post review");
      setDone(true);
      toast({ title: "Review published", message: "Thanks for the kind words.", tone: "success" });
      router.refresh();
    } catch (error) {
      toast({ title: "Could not post review", message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reviews" className="scroll-mt-24">
      <h2 className="font-display text-2xl font-bold text-navy">Customer reviews</h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-[300px_1fr]">
        <div className="rounded-2xl border border-mist bg-mist/30 p-5">
          <p className="font-display text-4xl font-extrabold text-navy">{Number(rating).toFixed(1)}</p>
          <Stars rating={Number(rating)} size={15} />
          <p className="mt-1 text-xs text-slate-500">{reviews.length} reviews</p>
          <div className="mt-4 space-y-1.5">
            {distribution.map((d) => (
              <div key={d.star} className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="w-3">{d.star}</span>
                <Star size={10} className="text-amber-400" fill="currentColor" />
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-bright to-sky"
                    style={{ width: `${reviews.length ? (d.count / reviews.length) * 100 : 0}%` }}
                  />
                </div>
                <span className="w-5 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {loggedIn ? (
            done ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-aqua/40 bg-aqua/5 p-4 text-sm text-ocean"
              >
                <BadgeCheck className="mb-1 inline text-aqua" size={16} /> Your review is live. Thank you —
                it genuinely helps.
              </motion.div>
            ) : (
              <form onSubmit={submit} className="rounded-2xl border border-mist bg-white p-5">
                <h3 className="text-sm font-semibold text-navy">Write a review</h3>
                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => setForm((f) => ({ ...f, rating: star }))}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      className="p-0.5"
                    >
                      <Star
                        size={22}
                        className={star <= (hover || form.rating) ? "text-amber-400" : "text-slate-200"}
                        fill={star <= (hover || form.rating) ? "currentColor" : "none"}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  minLength={10}
                  value={form.body}
                  onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                  rows={3}
                  placeholder="What did you make with it? Was it worth it?"
                  className="field mt-3 resize-none"
                />
                <button type="submit" disabled={submitting} className="btn btn-primary mt-3 !py-2.5 !text-sm">
                  {submitting ? "Posting…" : "Post review"}
                </button>
              </form>
            )
          ) : (
            <div className="rounded-2xl border border-mist bg-mist/30 p-4 text-sm text-slate-600">
              <a href="/account/login" className="font-semibold text-royal hover:underline">
                Sign in
              </a>{" "}
              to leave a review. Verified buyers get a badge.
            </div>
          )}

          <ul className="space-y-3">
            {reviews.map((review, i) => (
              <motion.li
                key={review.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.05, 0.3) }}
                className="rounded-2xl border border-mist bg-white p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-royal to-sky text-[11px] font-bold text-white">
                    {review.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-navy">
                      {review.name}
                      {review.verified && (
                        <span className="flex items-center gap-0.5 rounded-full bg-aqua/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-ocean">
                          <BadgeCheck size={9} /> Verified
                        </span>
                      )}
                    </p>
                    <Stars rating={review.rating} size={10} />
                  </div>
                  <time className="ml-auto text-[11px] text-slate-400">
                    {new Date(review.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                </div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">{review.body}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
