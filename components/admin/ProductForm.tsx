"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowLeft, ImagePlus, Save, Trash2, Upload } from "lucide-react";
import { saveProduct, deleteProduct, type ActionState } from "@/app/admin/actions";
import { CoverArt } from "@/components/CoverArt";
import { Badge, Field, FormMessage, Panel, SubmitButton, Toggle } from "@/components/admin/ui";

type ProductInput = {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  included: string[];
  category: string;
  price_cents: number;
  compare_at_cents: number;
  cover: { colors?: string[]; seed?: number };
  file_name: string;
  file_format: string;
  page_count: number;
  badge: string;
  featured: boolean;
  published: boolean;
  art_seed: number;
} | null;

export function ProductForm({
  product,
  categories,
  csrf,
  currencySymbol,
}: {
  product: ProductInput;
  categories: { slug: string; name: string }[];
  csrf: string;
  currencySymbol: string;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveProduct, null);
  const [preview, setPreview] = useState({
    title: product?.title ?? "",
    category: product?.category ?? categories[0]?.slug ?? "ebooks",
    file_format: product?.file_format ?? "PDF",
    art_seed: product?.art_seed ?? 3,
    cover: product?.cover ?? { colors: ["#1D4ED8", "#22D3EE", "#06182E"], seed: 3 },
    colors: product?.cover?.colors ?? ["#1D4ED8", "#22D3EE", "#06182E"],
    seed: product?.cover?.seed ?? product?.art_seed ?? 3,
  });
  const [fileName, setFileName] = useState(product?.file_name ?? "");

  return (
    <>
    <form action={action} className="space-y-4">
      <input type="hidden" name="csrf" value={csrf} />
      {product?.id && <input type="hidden" name="id" value={product.id} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-navy">
            {product ? product.title : "New product"}
          </h2>
          <p className="text-[12px] text-slate-500">
            {product ? "Everything here is live on the storefront the moment you save." : "Fill in the fields, upload a PDF, and publish."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/products" className="btn btn-ghost !py-2.5 !text-[12.5px]">
            <ArrowLeft size={14} /> Back
          </Link>
          <SubmitButton pending={pending}>
            <Save size={14} /> {product ? "Save changes" : "Create product"}
          </SubmitButton>
        </div>
      </div>

      <FormMessage state={state} />

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="space-y-4">
          <Panel title="Details">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Title"
                name="title"
                required
                defaultValue={product?.title}
                placeholder="The Quiet Launch Playbook"
                onChange={(e) => setPreview((p) => ({ ...p, title: e.target.value }))}
                className="sm:col-span-2"
              />
              <Field
                label="Subtitle"
                name="subtitle"
                defaultValue={product?.subtitle}
                placeholder="A 90-page guide to launching without the noise"
                className="sm:col-span-2"
              />
              <Field label="URL slug" name="slug" defaultValue={product?.slug} placeholder="quiet-launch-playbook" hint="Leave blank to generate from the title." />
              <Field label="Category">
                <select
                  name="category"
                  defaultValue={product?.category ?? categories[0]?.slug}
                  className="field !py-2.5 !text-[13px]"
                  onChange={(e) => setPreview((p) => ({ ...p, category: e.target.value }))}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label="Description"
                hint="Use a blank line between paragraphs."
                className="sm:col-span-2"
              >
                <textarea
                  name="description"
                  rows={6}
                  defaultValue={product?.description}
                  placeholder="What it is, who it's for, what problem it solves."
                  className="field resize-none !text-[13px]"
                />
              </Field>
              <Field
                label="What's included"
                hint="One item per line. Shows as a checklist on the product page."
                className="sm:col-span-2"
              >
                <textarea
                  name="included"
                  rows={4}
                  defaultValue={product?.included?.join("\n")}
                  placeholder={"92-page PDF\nLaunch calendar spreadsheet\nThree email templates"}
                  className="field resize-none !text-[13px]"
                />
              </Field>
            </div>
          </Panel>

          <Panel title="Price & badges">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field
                label={`Price (${currencySymbol})`}
                name="price"
                type="number"
                step="0.01"
                min="0"
                required
                defaultValue={product ? (product.price_cents / 100).toFixed(2) : ""}
                placeholder="24.00"
              />
              <Field
                label={`Compare-at (${currencySymbol})`}
                name="compareAt"
                type="number"
                step="0.01"
                min="0"
                defaultValue={product && product.compare_at_cents ? (product.compare_at_cents / 100).toFixed(2) : ""}
                placeholder="48.00"
                hint="Leave 0 to hide the strike-through."
              />
              <Field label="Badge">
                <select name="badge" defaultValue={product?.badge ?? ""} className="field !py-2.5 !text-[13px]">
                  <option value="">None</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="New">New</option>
                  <option value="50% Off">50% Off</option>
                </select>
              </Field>
              <Field label="Page count" name="pages" type="number" min="0" defaultValue={product?.page_count || ""} placeholder="92" />
              <Field
                label="File format label"
                name="fileFormat"
                defaultValue={product?.file_format ?? "PDF"}
                placeholder="PDF"
                hint="Auto-set when you upload a file."
              />
              <Field
                label="Cover seed"
                name="seed"
                type="number"
                min="1"
                max="60"
                defaultValue={preview.seed}
                hint="Changes the generated art composition."
                onChange={(e) => setPreview((p) => ({ ...p, seed: Number(e.target.value) }))}
              />
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Toggle name="published" label="Published (visible in shop)" defaultChecked={product ? product.published : true} />
              <Toggle name="featured" label="Feature on homepage" defaultChecked={product?.featured ?? false} />
            </div>
          </Panel>

          <Panel title="Product file" description="PDF, EPUB, ZIP or image · max 100MB · stored privately, served by signed links only">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-mist bg-mist/20 px-4 py-6 text-center transition hover:border-sky">
              <Upload size={20} className="text-royal" />
              <span className="mt-2 text-[12.5px] font-semibold text-navy">
                {fileName ? fileName : "Click to upload the deliverable"}
              </span>
              <span className="mt-0.5 text-[10.5px] text-slate-400">
                {product?.file_name ? "Uploading a new file replaces the old one." : "Buyers download this the second they pay."}
              </span>
              <input
                type="file"
                name="file"
                accept=".pdf,.zip,.epub,.png,.jpg,.jpeg,.webp"
                className="hidden"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
              />
            </label>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Live cover preview" description="Generated art — no image uploads to break">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-mist">
              <CoverArt
                product={{
                  title: preview.title || "Your product title",
                  category: preview.category,
                  cover: { colors: preview.colors, seed: preview.seed },
                  art_seed: preview.seed,
                  file_format: preview.file_format,
                }}
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {["color1", "color2", "color3"].map((name, i) => (
                <label key={name} className="block">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Colour {i + 1}
                  </span>
                  <input
                    type="color"
                    name={name}
                    defaultValue={preview.colors[i]}
                    className="h-9 w-full cursor-pointer rounded-lg border border-mist bg-white p-1"
                    onChange={(e) => {
                      const next = [...preview.colors];
                      next[i] = e.target.value;
                      setPreview((p) => ({ ...p, colors: next }));
                    }}
                  />
                </label>
              ))}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-slate-400">
              <ImagePlus size={11} /> Colours are stored per product and rendered as SVG art.
            </p>
          </Panel>

          <Panel title="Status">
            <ul className="space-y-2 text-[12px] text-slate-600">
              <li className="flex items-center justify-between">
                <span>Visibility</span>
                <Badge tone={product?.published === false ? "slate" : "green"}>
                  {product?.published === false ? "Draft" : "Published"}
                </Badge>
              </li>
              <li className="flex items-center justify-between">
                <span>Homepage feature</span>
                <Badge tone={product?.featured ? "blue" : "slate"}>{product?.featured ? "Featured" : "Standard"}</Badge>
              </li>
              <li className="flex items-center justify-between">
                <span>Stored file</span>
                <Badge tone={product?.file_name ? "green" : "amber"}>
                  {product?.file_name ? "Attached" : "Sample PDF"}
                </Badge>
              </li>
            </ul>
            {!product?.file_name && (
              <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-[10.5px] leading-relaxed text-amber-700">
                No file uploaded yet — buyers get a generated sample PDF so the download flow still works. Upload the real
                file above when it&apos;s ready.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </form>

    {product?.id && (
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Panel title="Danger zone" description="Deleting removes the product, its reviews and its stored file. Orders keep their records.">
          <form action={deleteProduct}>
            <input type="hidden" name="csrf" value={csrf} />
            <input type="hidden" name="id" value={product.id} />
            <button className="btn w-full border border-rose-200 bg-rose-50 !py-2.5 !text-[12.5px] text-rose-600 hover:bg-rose-100">
              <Trash2 size={14} /> Delete this product permanently
            </button>
          </form>
        </Panel>
      </div>
    )}
    </>
  );
}
