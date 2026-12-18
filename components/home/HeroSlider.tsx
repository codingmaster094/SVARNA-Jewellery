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
    <section className="relative w-full overflow-hidden min-h-[420px] sm:min-h-[500px] lg:h-[calc(100vh-132px)] lg:min-h-[540px] lg:max-h-[760px] flex items-center bg-[#2E0A16] text-cream">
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

      {/* Luxury wine-maroon gradient overlay for crisp text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#2E0A16]/90 via-primary/55 to-black/25 md:bg-gradient-to-r md:from-[#2E0A16]/85 md:via-primary/45 md:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2E0A16]/60 via-transparent to-transparent" />

      {/* Foreground Content */}
      <div className="relative z-10 max-w-[1600px] mx-auto w-full px-4 sm:px-8 lg:px-[60px] pt-14 pb-20 md:py-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={current._id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="max-w-xl space-y-5"
          >
            {current.badgeText && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-accent/25 backdrop-blur-sm border border-accent/60 text-accent text-xs font-semibold tracking-widest uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                {current.badgeText}
              </span>
            )}

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white drop-shadow-md">
              {current.title}
            </h1>

            {current.subtitle && (
              <p className="text-sm sm:text-base text-cream/90 leading-relaxed drop-shadow-sm">
                {current.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={current.ctaLink || "/shop"}
                className="px-7 py-3.5 rounded-full bg-accent text-primary font-bold text-sm hover:bg-accent-light transition shadow-lg"
              >
                {current.ctaText || "Shop Now"}
              </Link>
              <Link
                href="/shop"
                className="px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-sm border border-cream/50 text-cream font-medium text-sm hover:bg-white/20 transition"
              >
                View All Designs
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slider Controls */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 inset-x-0 z-20 max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] flex items-center justify-between">
          <div className="flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s._id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index % slides.length ? "w-8 bg-accent" : "w-2 bg-white/40"
                }`}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setIndex((prev) => (prev - 1 + slides.length) % slides.length)
              }
              className="p-2 rounded-full bg-black/25 backdrop-blur-sm border border-white/25 hover:bg-black/45 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              className="p-2 rounded-full bg-black/25 backdrop-blur-sm border border-white/25 hover:bg-black/45 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
