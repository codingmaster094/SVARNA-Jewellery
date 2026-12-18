"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export interface BannerItem {
  _id: string;
  title: string;
  subtitle?: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  videoUrl?: string;
  badgeText?: string;
}

const DEFAULT_HERO: BannerItem = {
  _id: "b1",
  title: "The Royal Bridal Edit",
  subtitle:
    "Heirloom Kundan & Antique Gold-Plated Sets crafted for your forever.",
  ctaText: "Explore Bridal",
  ctaLink: "/collections/bridal",
  image: "/images/products/50-pavan-wedding-gold-set1.jpg",
  videoUrl: "/videos/hero-bridal.mp4",
  badgeText: "NEW SEASON",
};

export default function HeroSlider({ banners }: { banners: BannerItem[] }) {
  const videoBanner = banners.find((b) => b.videoUrl) || banners[0] || DEFAULT_HERO;
  const heroVideoSrc = videoBanner.videoUrl || "/videos/hero-bridal.mp4";

  return (
    <section className="relative w-full overflow-hidden min-h-[calc(100vh-104px)] md:min-h-[calc(100vh-132px)] flex items-center bg-[#2E0A16] text-cream">
      {/* Full-bleed background video */}
      <video
        src={heroVideoSrc}
        poster={videoBanner.image}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Luxury wine-maroon gradient overlay for crisp text legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#2E0A16]/90 via-primary/55 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2E0A16]/60 via-transparent to-transparent" />

      {/* Foreground Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-16 md:py-24">
        <div className="max-w-xl space-y-5">
          {videoBanner.badgeText && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-accent/25 backdrop-blur-sm border border-accent/60 text-accent text-xs font-semibold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              {videoBanner.badgeText}
            </span>
          )}

          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white drop-shadow-md">
            {videoBanner.title}
          </h1>

          {videoBanner.subtitle && (
            <p className="text-sm sm:text-base text-cream/90 leading-relaxed drop-shadow-sm">
              {videoBanner.subtitle}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={videoBanner.ctaLink || "/collections/bridal"}
              className="px-7 py-3.5 rounded-full bg-accent text-primary font-bold text-sm hover:bg-accent-light transition shadow-lg"
            >
              {videoBanner.ctaText || "Explore Bridal"}
            </Link>
            <Link
              href="/shop"
              className="px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-sm border border-cream/50 text-cream font-medium text-sm hover:bg-white/20 transition"
            >
              View All Designs
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
