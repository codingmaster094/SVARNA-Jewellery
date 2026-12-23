import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Collection from "@/models/Collection";

export const metadata: Metadata = {
  title: "Curated Collections",
  description:
    "Explore Svarna's signature jewellery collections: Bridal, Festive, Daily Wear, Minimal Gold, and Gifts Under ₹999.",
};

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  let collections: Array<{
    _id: string;
    name: string;
    slug: string;
    tagline?: string;
    description?: string;
    bannerImage?: string;
  }> = [];

  try {
    await connectDB();
    const docs = await Collection.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean();
    collections = docs.map((c) => ({ ...c, _id: c._id.toString() }));
  } catch {
    // Graceful fallback
  }

  const CURRENT_COLLECTION_IMAGES: Record<string, string> = {
    bridal: "/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg",
    festive: "/images/bangles/classic-round-30-pointer-solitaire-diamond-lab-grown-diamond-bangle_1.jpg",
    "daily-wear": "/images/earrings/3ct-oval-lab-grown-diamond-stud-earrings_1.png",
    "minimal-gold": "/images/rings/asscher-10ct-solitaire-lab-grown-diamond-ring-with-baguette-diamond-accents_1.jpg",
    "gift-under-999": "/images/pendants/butterfly-bloom-marquise-pear-lab-grown-diamond-pendant_1.png",
    solitaire: "/images/rings/oval-4ct-solitaire-lab-grown-diamond-ring-with-round-diamond-band_1.jpg",
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2 border-b border-accent/25 pb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-accent font-semibold">
          Signature Stories
        </p>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-primary">
          Svarna Collections
        </h1>
        <p className="text-sm text-muted">
          Curated lab-grown diamond &amp; fine gold edits crafted for every milestone.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((col) => {
          const href =
            col.slug === "minimal-gold"
              ? "/category/rings"
              : col.slug === "gift-under-999"
                ? "/category/pendants"
                : col.slug === "daily-wear"
                  ? "/category/earrings"
                  : `/collections/${col.slug}`;
          return (
          <Link
            key={col._id}
            href={href}
            className="group bg-white rounded-2xl overflow-hidden border border-black/8 hover:border-accent/50 shadow-sm hover:shadow-xl transition-all flex flex-col"
          >
            <div className="relative aspect-[4/3] w-full bg-[#f8f7f5] overflow-hidden">
              <Image
                src={
                  CURRENT_COLLECTION_IMAGES[col.slug] ||
                  col.bannerImage ||
                  "/images/placeholder.jpg"
                }
                alt={col.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-contain p-6 mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6 flex flex-col flex-1 justify-between space-y-3">
              <div className="space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-accent font-semibold">
                  Collection
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-primary">
                  {col.name}
                </h2>
                {col.tagline && (
                  <p className="text-sm font-medium text-ink">{col.tagline}</p>
                )}
                {col.description && (
                  <p className="text-xs text-muted line-clamp-2">
                    {col.description}
                  </p>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary group-hover:text-accent transition">
                Explore Collection →
              </span>
            </div>
          </Link>
          );
        })}
      </div>
    </div>
  );
}
