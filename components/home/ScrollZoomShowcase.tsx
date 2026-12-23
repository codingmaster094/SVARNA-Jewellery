"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

const SIDE_IMAGES = [
  "/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg",
  "/images/earrings/3ct-oval-lab-grown-diamond-stud-earrings_1.png",
  "/images/rings/asscher-10ct-solitaire-lab-grown-diamond-ring-with-baguette-diamond-accents_1.jpg",
  "/images/pendants/butterfly-bloom-marquise-pear-lab-grown-diamond-pendant_1.png",
];

export default function ScrollZoomShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Top editorial text exits upward as the center showcase expands
  const headerY = useTransform(scrollYProgress, [0, 0.45], ["0%", "-120%"]);
  const headerOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);

  // Center showcase aperture expands from compact card to wide luxury showcase
  const centerScale = useTransform(scrollYProgress, [0, 0.75], [0.42, 1]);
  const centerRadius = useTransform(scrollYProgress, [0, 0.75], [24, 16]);

  // Flanking thumbnails push outward and fade out
  const leftX = useTransform(scrollYProgress, [0, 0.5], ["0%", "-140%"]);
  const rightX = useTransform(scrollYProgress, [0, 0.5], ["0%", "140%"]);
  const sideOpacity = useTransform(scrollYProgress, [0, 0.4], [0.9, 0]);

  // Overlay headline & CTA reveal near full expansion
  const overlayOpacity = useTransform(scrollYProgress, [0.45, 0.8], [0, 1]);
  const overlayY = useTransform(scrollYProgress, [0.45, 0.8], [32, 0]);

  return (
    <section
      ref={containerRef}
      className="relative h-[220vh] bg-[#1c1614] text-white"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8">
        {/* Top Editorial Copy (exits on scroll) */}
        <motion.div
          style={{ y: headerY, opacity: headerOpacity }}
          className="absolute top-14 sm:top-20 inset-x-4 sm:inset-x-10 max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-12 items-end z-20 pointer-events-none"
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-semibold mb-2">
              The Svarna Studio
            </p>
            <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Where Heirloom Craftsmanship Comes Alive
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-md md:justify-self-end">
            Scroll to step inside our signature studio—every necklace, ring, and
            bridal set is finished by hand to illuminate your most cherished
            moments.
          </p>
        </motion.div>

        {/* Flanking Side Thumbnails (push outward on scroll) */}
        <motion.div
          style={{ x: leftX, opacity: sideOpacity }}
          className="hidden lg:flex items-center gap-4 absolute left-10 bottom-16 z-10 pointer-events-none"
        >
          {SIDE_IMAGES.slice(0, 2).map((src, i) => (
            <div
              key={i}
              className="relative w-44 h-28 rounded-xl overflow-hidden border border-white/15 shadow-lg"
            >
              <Image
                src={src}
                alt="Svarna studio piece"
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>
          ))}
        </motion.div>

        <motion.div
          style={{ x: rightX, opacity: sideOpacity }}
          className="hidden lg:flex items-center gap-4 absolute right-10 bottom-16 z-10 pointer-events-none"
        >
          {SIDE_IMAGES.slice(2, 4).map((src, i) => (
            <div
              key={i}
              className="relative w-44 h-28 rounded-xl overflow-hidden border border-white/15 shadow-lg"
            >
              <Image
                src={src}
                alt="Svarna studio piece"
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>
          ))}
        </motion.div>

        {/* Center Expanding-Aperture Product Showcase */}
        <motion.div
          style={{
            scale: centerScale,
            borderRadius: centerRadius,
          }}
          className="relative w-[92vw] max-w-[1160px] h-[66vh] sm:h-[74vh] overflow-hidden shadow-2xl border border-white/15 z-10"
        >
          <Image
            src="/images/banners/studio-appointment.avif"
            alt="Neena Kyra Gold Necklace Showcase"
            fill
            sizes="1160px"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20" />

          {/* Revealed Overlay Headline & CTA */}
          <motion.div
            style={{ opacity: overlayOpacity, y: overlayY }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 space-y-5"
          >
            <span className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">
              Signature Craft
            </span>
            <h3 className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold text-white max-w-2xl leading-tight">
              Discover Pieces Designed To Tell Your Story
            </h3>
            <div className="w-16 h-px bg-white/50" />
            <Link
              href="/product/neena-kyra-gold-necklace"
              className="px-7 py-3 rounded-full bg-white text-[#1a1a1a] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-blush transition inline-flex items-center gap-2 shadow-lg"
            >
              <span>Explore Featured Piece</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
