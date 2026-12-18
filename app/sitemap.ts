import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Collection from "@/models/Collection";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/shop`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/collections`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/track-order`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    await connectDB();
    const [products, categories, collections] = await Promise.all([
      Product.find({ isActive: true }).select("slug updatedAt").lean(),
      Category.find({ isActive: true }).select("slug updatedAt").lean(),
      Collection.find({ isActive: true }).select("slug updatedAt").lean(),
    ]);

    return [
      ...staticRoutes,
      ...categories.map((c) => ({
        url: `${siteUrl}/category/${c.slug}`,
        lastModified: c.updatedAt || new Date(),
      })),
      ...collections.map((c) => ({
        url: `${siteUrl}/collections/${c.slug}`,
        lastModified: c.updatedAt || new Date(),
      })),
      ...products.map((p) => ({
        url: `${siteUrl}/product/${p.slug}`,
        lastModified: p.updatedAt || new Date(),
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
