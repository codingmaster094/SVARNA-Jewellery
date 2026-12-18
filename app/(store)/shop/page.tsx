import React from "react";
import type { Metadata } from "next";
import { queryProducts } from "@/services/product-service";
import ShopListingClient from "@/components/product/ShopListingClient";
import { ProductDTO } from "@/types/store";

export const metadata: Metadata = {
  title: "Shop All Jewellery",
  description:
    "Browse handcrafted necklaces, earrings, rings, bangles, and bridal sets at Svarna.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (k: string) =>
    typeof sp[k] === "string" ? (sp[k] as string) : undefined;

  let data = {
    products: [] as ProductDTO[],
    total: 0,
    page: 1,
    totalPages: 1,
  };

  try {
    const res = await queryProducts({
      category: str("category"),
      collection: str("collection"),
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
      search: str("search"),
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
    // Graceful fallback when MONGODB_URI is not yet configured
  }

  return (
    <ShopListingClient
      title={str("search") ? `Search: "${str("search")}"` : "All Jewellery"}
      subtitle="Crafted with heirloom artistry and modern grace."
      products={data.products}
      total={data.total}
      page={data.page}
      totalPages={data.totalPages}
    />
  );
}
