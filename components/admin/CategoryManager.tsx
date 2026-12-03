"use client";

import { useActionState, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { deleteCategory, saveCategory, type ActionState } from "@/app/admin/actions";

export type AdminCategory = {
  slug: string;
  name: string;
  tagline: string;
  sort_order: number;
};

export function CategoryManager({
  categories,
  csrf,
}: {
  categories: AdminCategory[];
  csrf: string;
}) {
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [state, action, pending] = useActionState<ActionState, FormData>(saveCategory, null);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="rounded-2xl border border-mist bg-white p-5">
        <h3 className="font-display text-sm font-bold text-navy">All categories ({categories.length})</h3>
        <div className="mt-4 divide-y divide-mist">
          {categories.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">No categories yet. Add your first book category on the right.</p>
          ) : (
            categories.map((cat) => (
              <div key={cat.slug} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy">{cat.name}</p>
                  <p className="truncate text-xs text-slate-500">{cat.tagline || "No tagline"}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                    /{cat.slug} · order {cat.sort_order}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing(cat)}
                    className="grid size-8 place-items-center rounded-lg border border-mist text-slate-600 transition hover:border-sky hover:text-royal"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <Pencil size={14} />
                  </button>
                  <form action={deleteCategory}>
                    <input type="hidden" name="csrf" value={csrf} />
                    <input type="hidden" name="slug" value={cat.slug} />
                    <button
                      type="submit"
                      className="grid size-8 place-items-center rounded-lg border border-mist text-slate-500 transition hover:border-rose-300 hover:text-rose-600"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-mist bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-navy">
            {editing ? `Edit "${editing.name}"` : "Add new category"}
          </h3>
          {editing && (
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-navy"
            >
              <X size={13} /> Cancel
            </button>
          )}
        </div>

        <form key={editing?.slug ?? "new"} action={action} className="mt-4 space-y-3">
          <input type="hidden" name="csrf" value={csrf} />
          {editing && <input type="hidden" name="originalSlug" value={editing.slug} />}

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Category name</label>
            <input
              name="name"
              required
              defaultValue={editing?.name ?? ""}
              placeholder="e.g. Fiction, Self-Help, Finance"
              className="field !py-2 !text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Slug (optional)</label>
            <input
              name="slug"
              defaultValue={editing?.slug ?? ""}
              placeholder="auto-generated from name"
              className="field !py-2 !font-mono !text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Tagline</label>
            <input
              name="tagline"
              defaultValue={editing?.tagline ?? ""}
              placeholder="Short description shown on the category card"
              className="field !py-2 !text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Sort order</label>
            <input
              name="sortOrder"
              type="number"
              defaultValue={editing?.sort_order ?? categories.length + 1}
              className="field !py-2 !text-sm"
            />
          </div>

          {state && (
            <p className={`text-xs font-medium ${state.ok ? "text-emerald-600" : "text-rose-600"}`}>
              {state.message}
            </p>
          )}

          <button type="submit" disabled={pending} className="btn btn-primary w-full !py-2.5 !text-xs">
            <Plus size={14} /> {pending ? "Saving…" : editing ? "Save changes" : "Add category"}
          </button>
        </form>
      </div>
    </div>
  );
}
