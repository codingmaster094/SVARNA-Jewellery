"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, X, Film } from "lucide-react";

export interface ReelItem {
  _id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  caption?: string;
  product?: {
    name: string;
    slug: string;
  } | null;
}

export default function ReelsCarousel({ reels }: { reels: ReelItem[] }) {
  const [activeReel, setActiveReel] = useState<ReelItem | null>(null);

  if (reels.length === 0) return null;

  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] space-y-6">
      <div className="flex items-end justify-between border-b border-accent/25 pb-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5" /> Style in Motion
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
            Svarna Reels &amp; Lookbook
          </h2>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-3 snap-x">
        {reels.map((reel) => (
          <button
            key={reel._id}
            type="button"
            onClick={() => setActiveReel(reel)}
            className="group relative w-52 sm:w-60 aspect-[9/14] rounded-2xl overflow-hidden border border-accent/30 bg-black shrink-0 snap-start text-left shadow-md"
          >
            <Image
              src={reel.thumbnailUrl}
              alt={reel.title}
              fill
              sizes="240px"
              className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 text-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition">
              <Play className="w-5 h-5 fill-primary ml-0.5" />
            </div>
            <div className="absolute bottom-3 inset-x-3 text-white">
              <p className="font-semibold text-sm line-clamp-1">{reel.title}</p>
              {reel.caption && (
                <p className="text-[11px] text-white/80 line-clamp-1">
                  {reel.caption}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Modal Player */}
      {activeReel && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setActiveReel(null)}
          />
          <div className="relative z-10 w-full max-w-sm bg-primary rounded-3xl overflow-hidden border border-accent/50 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveReel(null)}
              aria-label="Close video"
              className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/50 text-white hover:bg-black/80"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[9/14] bg-black">
              <video
                src={activeReel.videoUrl}
                poster={activeReel.thumbnailUrl}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 bg-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-primary truncate">
                  {activeReel.title}
                </p>
                {activeReel.caption && (
                  <p className="text-xs text-muted truncate">
                    {activeReel.caption}
                  </p>
                )}
              </div>
              {activeReel.product?.slug && (
                <Link
                  href={`/product/${activeReel.product.slug}`}
                  onClick={() => setActiveReel(null)}
                  className="px-4 py-2 rounded-full bg-primary text-cream text-xs font-semibold shrink-0"
                >
                  Shop Piece
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
