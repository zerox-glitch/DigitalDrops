import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { getProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Resolve a comma-separated list of product ids (used by the guest wishlist). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = (searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 40);
  if (ids.length === 0) return NextResponse.json({ products: [] });

  const placeholders = ids.map(() => "?").join(",");
  const { rows } = await q<any>(
    `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON c.slug = p.category
      WHERE p.id IN (${placeholders}) AND p.published = TRUE`,
    ids
  );
  void getProducts;
  return NextResponse.json({ products: rows });
}
