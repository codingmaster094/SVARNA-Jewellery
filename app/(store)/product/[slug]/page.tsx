import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/services/product-service";
import ProductDetailClient from "@/components/product/ProductDetailClient";
import { ProductDTO } from "@/types/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await getProductBySlug(slug);
    if (!data) return { title: "Product Not Found" };
    return {
      title: data.product.name,
      description: data.product.shortDescription || data.product.description.slice(0, 155),
      openGraph: {
        title: data.product.name,
        description: data.product.shortDescription || data.product.description.slice(0, 155),
        images: data.product.images?.[0] ? [data.product.images[0]] : [],
      },
    };
  } catch {
    return { title: "Svarna Jewellery" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: Awaited<ReturnType<typeof getProductBySlug>> = null;
  try {
    data = await getProductBySlug(slug);
  } catch {
    notFound();
  }

  if (!data) {
    notFound();
  }

  const product = data.product as unknown as ProductDTO;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    brand: { "@type": "Brand", name: "Svarna" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.effectivePrice,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: Math.max(1, product.reviewCount),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        completeTheLook={data.completeTheLook as unknown as ProductDTO[]}
        relatedProducts={data.relatedProducts as unknown as ProductDTO[]}
      />
    </>
  );
}
