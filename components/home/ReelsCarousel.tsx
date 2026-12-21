"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Film } from "lucide-react";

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

function getReelHref(reel: ReelItem): string {
  if (reel.product?.slug) return `/product/${reel.product.slug}`;
  const t = `${reel.title} ${reel.caption || ""}`.toLowerCase();
  if (t.includes("gift")) return "/category/gifting";
  if (t.includes("bridal")) return "/category/bridal-sets";
  if (t.includes("jhumka") || t.includes("earring")) return "/category/earrings";
  if (t.includes("necklace")) return "/category/necklaces";
  if (t.includes("bangle") || t.includes("kada")) return "/category/bangles";
  if (t.includes("bracelet")) return "/category/bracelets";
  if (t.includes("anklet")) return "/category/anklets";
  if (t.includes("maang")) return "/category/maangtikka";
  if (t.includes("ring") || t.includes("diamond")) return "/category/rings";
  return "/shop";
}

export default function ReelsCarousel({ reels }: { reels: ReelItem[] }) {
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
          <Link
            key={reel._id}
            href={getReelHref(reel)}
            className="group relative w-52 sm:w-60 aspect-[9/14] rounded-2xl overflow-hidden border border-accent/30 bg-black shrink-0 snap-start text-left shadow-md block"
          >
            {reel.videoUrl ? (
              <video
                src={reel.videoUrl}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <Image
                src={reel.thumbnailUrl}
                alt={reel.title}
                fill
                sizes="240px"
                className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 inset-x-3 text-white">
              <p className="font-semibold text-sm line-clamp-1">{reel.title}</p>
              {reel.caption && (
                <p className="text-[11px] text-white/80 line-clamp-1">
                  {reel.caption}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
