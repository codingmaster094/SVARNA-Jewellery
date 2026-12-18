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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-accent/25 pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
          Signature Stories
        </p>
        <h1 className="font-heading text-4xl font-bold text-primary">
          Svarna Collections
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {collections.map((col) => (
          <Link
            key={col._id}
            href={`/collections/${col.slug}`}
            className="group bg-white rounded-3xl overflow-hidden border border-accent/30 luxury-shadow grid grid-cols-1 sm:grid-cols-2"
          >
            <div className="relative aspect-[4/3] sm:aspect-auto min-h-[220px] bg-blush">
              <Image
                src={col.bannerImage || "/images/placeholder.jpg"}
                alt={col.name}
                fill
                sizes="320px"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6 flex flex-col justify-center space-y-2">
              <p className="text-xs uppercase tracking-widest text-accent font-semibold">
                Collection
              </p>
              <h2 className="font-heading text-3xl font-bold text-primary">
                {col.name}
              </h2>
              {col.tagline && (
                <p className="text-sm font-medium text-ink">{col.tagline}</p>
              )}
              {col.description && (
                <p className="text-xs text-muted line-clamp-3">
                  {col.description}
                </p>
              )}
              <span className="pt-2 text-xs font-semibold text-primary underline underline-offset-4">
                Explore Collection →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
