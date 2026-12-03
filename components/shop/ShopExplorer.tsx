"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { DropEmpty } from "@/components/CartDrawer";
import type { Product } from "@/lib/store";

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "newest", label: "Newest" },
  { id: "rating", label: "Top rated" },
];

const PRICE_BANDS = [
  { id: "any", label: "Any price", min: 0, max: Infinity },
  { id: "under-15", label: "Under $15", min: 0, max: 1499 },
  { id: "15-30", label: "$15 – $30", min: 1500, max: 2999 },
  { id: "30-50", label: "$30 – $50", min: 3000, max: 4999 },
  { id: "50-plus", label: "$50+", min: 5000, max: Infinity },
];

export function ShopExplorer({
  products,
  categories,
  currencySymbol = "$",
  initialCategory = "",
  heading,
  lockCategory = false,
}: {
  products: Product[];
  categories: { slug: string; name: string }[];
  currencySymbol?: string;
  initialCategory?: string;
  heading?: string;
  lockCategory?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [band, setBand] = useState("any");
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const chosenBand = PRICE_BANDS.find((b) => b.id === band) ?? PRICE_BANDS[0];
    let list = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (p.price_cents < chosenBand.min || p.price_cents > chosenBand.max) return false;
      if (Number(p.rating) < minRating) return false;
      if (query.trim()) {
        const haystack = `${p.title} ${p.subtitle} ${p.description}`.toLowerCase();
        if (!haystack.includes(query.trim().toLowerCase())) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price_cents - b.price_cents;
        case "price-desc":
          return b.price_cents - a.price_cents;
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "rating":
          return Number(b.rating) - Number(a.rating);
        default:
          return Number(b.featured) - Number(a.featured) || b.sales - a.sales;
      }
    });
    return list;
  }, [products, query, category, band, minRating, sort]);

  const activeFilters = [category, band !== "any" ? band : "", minRating ? String(minRating) : ""].filter(Boolean).length;

  const reset = () => {
    setQuery("");
    if (!lockCategory) setCategory("");
    setBand("any");
    setMinRating(0);
    setSort("featured");
  };

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Category</h3>
        <div className="space-y-1">
          {!lockCategory && (
            <FilterRow active={category === ""} onClick={() => setCategory("")} label="All products" />
          )}
          {categories.map((c) => (
            <FilterRow
              key={c.slug}
              active={category === c.slug}
              onClick={() => setCategory(c.slug)}
              label={c.name}
              count={products.filter((p) => p.category === c.slug).length}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Price</h3>
        <div className="space-y-1">
          {PRICE_BANDS.map((b) => (
            <FilterRow key={b.id} active={band === b.id} onClick={() => setBand(b.id)} label={b.label} />
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Rating</h3>
        <div className="space-y-1">
          {[0, 4, 4.5, 4.8].map((r) => (
            <FilterRow
              key={r}
              active={minRating === r}
              onClick={() => setMinRating(r)}
              label={
                <span className="flex items-center gap-1.5">
                  {r === 0 ? (
                    "Any rating"
                  ) : (
                    <>
                      <Star size={11} className="text-amber-400" fill="currentColor" /> {r}+
                    </>
                  )}
                </span>
              }
            />
          ))}
        </div>
      </div>

      <button onClick={reset} className="text-xs font-semibold text-royal hover:underline">
        Reset all filters
      </button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-2xl border border-mist bg-white p-5">{filterPanel}</div>
      </aside>

      <div>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search this collection…"
              className="field !pl-10"
              aria-label="Search products"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="field !w-auto !py-2.5 text-sm"
            aria-label="Sort products"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => setFiltersOpen(true)}
            className="btn btn-ghost !px-4 !py-2.5 !text-xs lg:hidden"
            aria-label="Open filters"
          >
            <SlidersHorizontal size={14} /> Filters{activeFilters ? ` (${activeFilters})` : ""}
          </button>
        </div>

        <div className="mb-6 flex items-center justify-between text-sm text-slate-500">
          <p aria-live="polite">
            <strong className="text-navy">{filtered.length}</strong> {filtered.length === 1 ? "product" : "products"}
            {heading ? ` in ${heading}` : ""}
          </p>
          {activeFilters > 0 && (
            <button onClick={reset} className="text-xs font-semibold text-royal hover:underline">
              Clear filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-mist bg-mist/20 py-16 text-center">
            <DropEmpty />
            <h3 className="mt-4 font-display text-lg font-bold text-navy">Nothing here — yet</h3>
            <p className="mt-1 max-w-xs text-sm text-slate-500">
              No products match those filters. Loosen one and the shelf refills instantly.
            </p>
            <button onClick={reset} className="btn btn-primary mt-5 !py-2.5 !text-sm">
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} currencySymbol={currencySymbol} />
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-[95] bg-navy/40 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFiltersOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 34 }}
              className="fixed inset-x-0 bottom-0 z-[96] max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6 lg:hidden"
              role="dialog"
              aria-label="Filters"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
                  <Filter size={16} /> Filters
                </h2>
                <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="rounded-full p-2 hover:bg-mist">
                  <X size={18} />
                </button>
              </div>
              {filterPanel}
              <button onClick={() => setFiltersOpen(false)} className="btn btn-primary mt-6 w-full">
                Show {filtered.length} products
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterRow({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13.5px] transition ${
        active ? "bg-mist font-semibold text-royal" : "text-slate-600 hover:bg-mist/60 hover:text-navy"
      }`}
    >
      <span>{label}</span>
      {count !== undefined && <span className="text-[11px] text-slate-400">{count}</span>}
    </button>
  );
}
