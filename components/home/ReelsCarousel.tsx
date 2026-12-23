"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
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
  if (t.includes("pendant")) return "/category/pendants";
  if (t.includes("jhumka") || t.includes("earring") || t.includes("stud")) return "/category/earrings";
  if (t.includes("necklace")) return "/category/necklaces";
  if (t.includes("bangle") || t.includes("kada")) return "/category/bangles";
  if (t.includes("bracelet")) return "/category/bracelets";
  if (t.includes("anklet")) return "/category/anklets";
  if (t.includes("maang")) return "/category/maangtikka";
  if (t.includes("ring") || t.includes("diamond")) return "/category/rings";
  return "/shop";
}

function FanOutReelCard({
  reel,
  idx,
  total,
  progress,
}: {
  reel: ReelItem;
  idx: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const centerIndex = (total - 1) / 2;
  const offsetSlots = idx - centerIndex;
  // Spread out from center (0px) to horizontal row positions as user scrolls
  const targetX = offsetSlots * 286;
  const startThreshold = Math.min(0.65, idx * 0.08);
  const endThreshold = Math.min(0.95, startThreshold + 0.35);

  const x = useTransform(progress, [startThreshold, endThreshold], [0, targetX]);
  const scale = useTransform(
    progress,
    [startThreshold, endThreshold],
    [idx === 0 ? 1 : 0.92, 1]
  );
  const rotate = useTransform(
    progress,
    [startThreshold, endThreshold],
    [idx === 0 ? 0 : (idx % 2 === 0 ? -3 : 3), 0]
  );

  return (
    <motion.div
      style={{
        x,
        scale,
        rotate,
        zIndex: total - idx,
      }}
      className="absolute left-1/2 -translate-x-1/2 w-60 sm:w-64 aspect-[9/16] rounded-2xl overflow-hidden border border-accent/40 bg-black shadow-xl"
    >
      <Link href={getReelHref(reel)} className="group block w-full h-full relative">
        {reel.videoUrl ? (
          <video
            src={reel.videoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              const cutoff = Math.min(v.duration - 5, v.duration * 0.75);
              if (v.duration > 6 && v.currentTime >= cutoff) {
                v.currentTime = 0;
              }
            }}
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
    </motion.div>
  );
}

export default function ReelsCarousel({ reels }: { reels: ReelItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  if (reels.length === 0) return null;

  return (
    <section ref={containerRef} className="relative lg:h-[160vh] bg-white">
      <div className="lg:sticky lg:top-20 flex flex-col justify-center max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] py-8 lg:py-10 space-y-6 overflow-hidden">
        <div className="flex items-end justify-between border-b border-accent/25 pb-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8a6523] font-semibold flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" /> Style in Motion
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
              Svarna Reels &amp; Lookbook
            </h2>
          </div>
          <p className="hidden lg:block text-xs text-muted">
            Scroll to reveal all {reels.length} reels
          </p>
        </div>

        {/* Desktop: Center-stacked -> fan-out on scroll */}
        <div className="hidden lg:flex relative h-[460px] w-full items-center justify-center">
          {reels.map((reel, idx) => (
            <FanOutReelCard
              key={reel._id}
              reel={reel}
              idx={idx}
              total={reels.length}
              progress={scrollYProgress}
            />
          ))}
        </div>

        {/* Mobile: Horizontal swipe strip */}
        <div className="flex lg:hidden gap-4 overflow-x-auto pb-3 snap-x">
          {reels.map((reel) => (
            <Link
              key={reel._id}
              href={getReelHref(reel)}
              className="group relative w-52 aspect-[9/14] rounded-2xl overflow-hidden border border-accent/30 bg-black shrink-0 snap-start text-left shadow-md block"
            >
              {reel.videoUrl ? (
                <video
                  src={reel.videoUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onTimeUpdate={(e) => {
                    const v = e.currentTarget;
                    const cutoff = Math.min(v.duration - 5, v.duration * 0.75);
                    if (v.duration > 6 && v.currentTime >= cutoff) {
                      v.currentTime = 0;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={reel.thumbnailUrl}
                  alt={reel.title}
                  fill
                  sizes="220px"
                  className="object-cover opacity-90"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 inset-x-3 text-white">
                <p className="font-semibold text-sm line-clamp-1">{reel.title}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
