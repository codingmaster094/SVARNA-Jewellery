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
  badgeText?: string;
}

const FALLBACK_BANNERS: BannerItem[] = [
  {
    _id: "b1",
    title: "The Royal Bridal Edit",
    subtitle: "Heirloom Kundan & Antique Gold-Plated Sets crafted for your forever.",
    ctaText: "Explore Bridal",
    ctaLink: "/collections/bridal",
    image: "/images/products/50-pavan-wedding-gold-set1.jpg",
    badgeText: "NEW SEASON",
  },
  {
    _id: "b2",
    title: "Festive Glow & Jhumkas",
    subtitle: "Flat 10% off your first order with code WELCOME10.",
    ctaText: "Shop Festive",
    ctaLink: "/collections/festive",
    image: "/images/products/AKSHAINIE-GOLD-JHUMKA.jpg",
    badgeText: "LIMITED OFFER",
  },
  {
    _id: "b3",
    title: "Minimal Gold Everyday",
    subtitle: "Delicate chains, solitaires, and gifts under ₹999.",
    ctaText: "Shop Minimal",
    ctaLink: "/collections/minimal-gold",
    image: "/images/products/avian-butterfly-diamond-pendant.jpg",
    badgeText: "BEST SELLERS",
  },
];

export default function HeroSlider({ banners }: { banners: BannerItem[] }) {
  const slides = banners.length > 0 ? banners : FALLBACK_BANNERS;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-dark to-[#2E0A16] text-cream">
      {/* Subtle luxury gold radial glow */}
      <div className="pointer-events-none absolute -top-32 -right-32 w-[460px] h-[460px] rounded-full bg-accent/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-blush/10 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center min-h-[470px]">
        {/* Left Copy */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current._id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45 }}
            className="space-y-5 z-10"
          >
            {current.badgeText && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-accent/20 border border-accent/50 text-accent text-xs font-semibold tracking-widest uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                {current.badgeText}
              </span>
            )}
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white">
              {current.title}
            </h1>
            {current.subtitle && (
              <p className="text-sm sm:text-base text-cream/80 max-w-lg leading-relaxed">
                {current.subtitle}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={current.ctaLink}
                className="px-7 py-3.5 rounded-full bg-accent text-primary font-bold text-sm hover:bg-accent-light transition shadow-lg"
              >
                {current.ctaText}
              </Link>
              <Link
                href="/shop"
                className="px-7 py-3.5 rounded-full border border-cream/40 text-cream font-medium text-sm hover:bg-white/10 transition"
              >
                View All Designs
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Right Image */}
        <div className="relative flex justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current._id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.5 }}
              className="relative w-full max-w-md aspect-[4/4.3] rounded-3xl overflow-hidden border-2 border-accent/50 shadow-2xl bg-blush/20"
            >
              <Image
                src={current.image}
                alt={current.title}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 450px"
                className="object-cover"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-primary/80 backdrop-blur-md border border-accent/40 px-4 py-2.5 flex items-center justify-between text-xs text-cream">
                <span className="font-medium">✨ Handcrafted &amp; Skin-Safe</span>
                <span className="text-accent font-semibold">Free Shipping ₹999+</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-6 flex items-center justify-between">
          <div className="flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s._id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-8 bg-accent" : "w-2 bg-white/35"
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
              className="p-2 rounded-full border border-white/25 hover:bg-white/10 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              className="p-2 rounded-full border border-white/25 hover:bg-white/10 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
