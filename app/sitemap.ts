import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://digitaldrops.store";
  const staticRoutes = ["", "/shop", "/categories", "/about", "/contact", "/terms", "/cart", "/account/login"].map(
    (route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })
  );

  try {
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    return [
      ...staticRoutes,
      ...categories.map((c) => ({
        url: `${base}/categories/${c.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
      ...products.map((p) => ({
        url: `${base}/shop/${p.slug}`,
        lastModified: new Date(p.updated_at ?? Date.now()),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
