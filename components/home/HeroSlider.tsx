"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export interface BannerItem {
  _id: string;
  title: string;
  subtitle?: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  videoUrl?: string;
  badgeText?: string;
  slideIntervalSeconds?: number;
}

const DEFAULT_BANNERS: BannerItem[] = [
  {
    _id: "b1",
    title: "The Royal Bridal Edit",
    subtitle:
      "Heirloom Kundan & Antique Gold-Plated Sets crafted for your forever.",
    ctaText: "Explore Bridal",
    ctaLink: "/collections/bridal",
    image: "/images/hero-banner.jpg",
    badgeText: "NEW SEASON",
  },
  {
    _id: "b2",
    title: "Neena Kyra Gold Necklace",
    subtitle:
      "Handcrafted statement gold-plated necklace designed to illuminate every celebration.",
    ctaText: "Shop Necklace",
    ctaLink: "/product/neena-kyra-gold-necklace",
    image: "/images/hero-banner-2.jpg",
    badgeText: "FEATURED PIECE",
  },
];

export default function HeroSlider({ banners }: { banners: BannerItem[] }) {
  const slides = banners.length > 0 ? banners : DEFAULT_BANNERS;
  const [index, setIndex] = useState(0);

  const current = slides[index % slides.length];
  const intervalMs = Math.max(2, current?.slideIntervalSeconds || 6) * 1000;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setTimeout(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => clearTimeout(timer);
  }, [slides.length, index, intervalMs]);

  return (
    <section className="relative w-full overflow-hidden min-h-[380px] sm:min-h-[450px] lg:h-[510px] xl:h-[560px] flex items-center bg-[#1c1614] text-white">
      {/* Full-bleed background banner image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current._id}
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          <Image
            src={current.image || "/images/hero-banner.jpg"}
            alt={current.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[72%_center] md:object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* Editorial gradient overlay for crisp text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent md:bg-gradient-to-r md:from-black/75 md:via-black/35 md:to-transparent" />

      {/* Foreground Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-16 lg:px-20 pt-12 pb-16 md:py-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={current._id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="max-w-lg space-y-4"
          >
            {current.badgeText && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-white/15 backdrop-blur-sm border border-white/30 text-blush text-[11px] font-semibold tracking-widest uppercase">
                <Sparkles className="w-3 h-3 text-accent" />
                {current.badgeText}
              </span>
            )}

            <h1 className="font-heading text-3xl sm:text-5xl lg:text-[52px] font-bold leading-tight text-white drop-shadow-md">
              {current.title}
            </h1>

            {current.subtitle && (
              <p className="text-xs sm:text-sm md:text-base text-white/90 leading-relaxed drop-shadow-sm">
                {current.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={current.ctaLink || "/shop"}
                className="px-7 py-3 rounded-[4px] bg-white text-[#1a1a1a] font-semibold text-xs uppercase tracking-[0.12em] hover:bg-blush transition shadow-md"
              >
                {current.ctaText || "Explore Now"}
              </Link>
              <Link
                href="/shop"
                className="px-6 py-3 rounded-[4px] bg-black/35 backdrop-blur-sm border border-white/55 text-white font-medium text-xs uppercase tracking-[0.12em] hover:bg-white/15 transition"
              >
                View All Designs
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ORRA-style Circular Edge Arrows & Centered Dots */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() =>
              setIndex((prev) => (prev - 1 + slides.length) % slides.length)
            }
            className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 text-[#1a1a1a] shadow-md items-center justify-center hover:bg-white transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 text-[#1a1a1a] shadow-md items-center justify-center hover:bg-white transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 inset-x-0 z-20 flex items-center justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s._id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index % slides.length ? "w-6 bg-white" : "w-2 bg-white/45"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
