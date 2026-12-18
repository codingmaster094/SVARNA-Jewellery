import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import Collection from "@/models/Collection";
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
    title: `${label} Collection`,
    description: `Shop the ${label} collection at Svarna Jewellery.`,
  };
}

export default async function CollectionDetailPage({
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

  let name = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  let tagline = "Handcrafted luxury pieces curated for every chapter.";

  let data = {
    products: [] as ProductDTO[],
    total: 0,
    page: 1,
    totalPages: 1,
  };

  try {
    await connectDB();
    const col = await Collection.findOne({ slug }).lean();
    if (col) {
      name = col.name;
      if (col.tagline) tagline = col.tagline;
    }

    const res = await queryProducts({
      collection: slug,
      category: str("category"),
      material: str("material"),
      occasion: str("occasion"),
      minPrice: str("minPrice") ? Number(str("minPrice")) : undefined,
      maxPrice: str("maxPrice") ? Number(str("maxPrice")) : undefined,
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
    // Graceful fallback
  }

  return (
    <ShopListingClient
      title={name}
      subtitle={tagline}
      products={data.products}
      total={data.total}
      page={data.page}
      totalPages={data.totalPages}
      fixedCollection={slug}
    />
  );
}
