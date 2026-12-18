import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import { queryProducts } from "@/services/product-service";
import ShopListingClient from "@/components/product/ShopListingClient";
import { ProductDTO } from "@/types/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const label = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return {
    title: `${label} Jewellery`,
    description: `Explore Svarna's handcrafted ${label} collection.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const str = (k: string) =>
    typeof sp[k] === "string" ? (sp[k] as string) : undefined;

  let categoryName = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  let categoryDesc = `Curated ${categoryName} crafted for timeless elegance.`;

  let data = {
    products: [] as ProductDTO[],
    total: 0,
    page: 1,
    totalPages: 1,
  };

  try {
    await connectDB();
    const cat = await Category.findOne({ slug }).lean();
    if (cat) {
      categoryName = cat.name;
      if (cat.description) categoryDesc = cat.description;
    }

    const res = await queryProducts({
      category: slug,
      material: str("material"),
      occasion: str("occasion"),
      minPrice: str("minPrice") ? Number(str("minPrice")) : undefined,
      maxPrice: str("maxPrice") ? Number(str("maxPrice")) : undefined,
      size: str("size"),
      color: str("color"),
      minRating: str("minRating") ? Number(str("minRating")) : undefined,
      minDiscount: str("minDiscount") ? Number(str("minDiscount")) : undefined,
      inStock: str("inStock") === "true",
      offerOnly: str("offerOnly") === "true",
      sort: str("sort") || "newest",
      page: str("page") ? Number(str("page")) : 1,
      limit: 12,
    });
    data = {
      products: res.products as unknown as ProductDTO[],
      total: res.total,
      page: res.page,
      totalPages: res.totalPages,
    };
  } catch {
    // Graceful fallback when DB is not yet configured
  }

  return (
    <ShopListingClient
      title={categoryName}
      subtitle={categoryDesc}
      products={data.products}
      total={data.total}
      page={data.page}
      totalPages={data.totalPages}
      hideCategory
      fixedCategory={slug}
    />
  );
}
