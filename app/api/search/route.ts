import { NextResponse } from "next/server";
import { getProducts } from "@/lib/store";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/money";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim().slice(0, 80);
  if (!query) return NextResponse.json({ products: [] });
  const [products, settings] = await Promise.all([
    getProducts({ search: query, limit: 6 }),
    getSettings(),
  ]);
  return NextResponse.json({
    products: products.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle,
      price: money(p.price_cents, settings.currencySymbol),
    })),
  });
}
