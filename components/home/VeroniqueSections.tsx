"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function ParallaxIntroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const leftY = useTransform(scrollYProgress, [0, 1], ["-10%", "8%"]);
  const rightY = useTransform(scrollYProgress, [0, 1], ["8%", "-10%"]);

  return (
    <section
      ref={ref}
      className="bg-white py-16 sm:py-24 overflow-hidden border-b border-[#f0ece4]"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Parallax Frame */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-tile shadow-sm">
            <motion.div
              style={{ y: leftY }}
              className="relative w-full h-[124%] -top-[12%]"
            >
              <Image
                src="/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg"
                alt="Handcrafted Bridal Heritage"
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
            </motion.div>
          </div>
        </div>

        {/* Center Editorial Copy */}
        <div className="lg:col-span-4 space-y-4 text-center lg:text-left">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a6523] font-semibold">
            Bespoke Craftsmanship
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#1a1a1a] leading-tight">
            Pieces Created For Your Story
          </h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Every Svarna silhouette balances timeless Indian artistry with
            effortless modern wearability—designed to move with you from
            intimate celebrations to grand milestones.
          </p>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1a1a1a] hover:text-accent transition pt-1"
          >
            <span>Explore Signature Edits</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Right Parallax Frame */}
        <div className="lg:col-span-3">
          <div className="relative aspect-[5/6] w-full rounded-xl overflow-hidden bg-tile shadow-sm">
            <motion.div
              style={{ y: rightY }}
              className="relative w-full h-[124%] -top-[12%]"
            >
              <Image
                src="/images/stude/3ct-oval-lab-grown-diamond-stud-earrings_1.png"
                alt="Festive Gold Jhumka"
                fill
                sizes="(max-width: 1024px) 100vw, 340px"
                className="object-cover"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface ChapterItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  bannerImage: string;
  href: string;
  products: Array<{
    name: string;
    slug: string;
    image: string;
  }>;
}

const CHAPTERS: ChapterItem[] = [
  {
    id: "bridal-chapter",
    eyebrow: "Chapter I · Bridal",
    title: "Royal Bridal Heritage",
    description:
      "Certified lab-grown diamond solitaires, tennis necklaces, and fine gold rings crafted for your forever moments.",
    bannerImage: "/images/banners/make-something-new.avif",
    href: "/collections/bridal",
    products: [
      {
        name: "50 Pavan Wedding Gold Set",
        slug: "20-pointer-round-lab-grown-diamond-tennis-necklace",
        image: "/images/rings/asscher-10ct-solitaire-lab-grown-diamond-ring-with-baguette-diamond-accents_1.jpg",
      },
      {
        name: "Ranvita Diamond Ring",
        slug: "ranvita-diamond-ring",
        image: "/images/rings/oval-4ct-solitaire-lab-grown-diamond-ring-with-round-diamond-band_1.jpg",
      },
      {
        name: "Danusiya Navaratna Ring",
        slug: "danusiya-navaratna-ring",
        image: "/images/rings/princess-3ct-classic-solitaire-ring_1.png",
      },
    ],
  },
  {
    id: "festive-chapter",
    eyebrow: "Chapter II · Festive",
    title: "Gardens of Gold & Glow",
    description:
      "Sculpted jhumkas, statement necklaces, and radiant bangles made to shimmer under festive lights.",
    bannerImage: "/images/banners/bangles-editorial.avif",
    href: "/collections/festive",
    products: [
      {
        name: "Neena Kyra Gold Necklace",
        slug: "20-pointer-round-lab-grown-diamond-tennis-necklace",
        image: "/images/bangles/classic-round-30-pointer-solitaire-diamond-lab-grown-diamond-bangle_1.jpg",
      },
      {
        name: "Akshainie Gold Jhumka",
        slug: "akshainie-gold-jhumka",
        image: "/images/rings/asscher-10ct-solitaire-lab-grown-diamond-ring-with-baguette-diamond-accents_1.jpg",
      },
      {
        name: "Ava Emerald Ring",
        slug: "ava-emerald-ring",
        image: "/images/bangles/classic-round-30-pointer-solitaire-diamond-lab-grown-diamond-bangle_1.jpg",
      },
    ],
  },
];

function ChapterBlock({
  chapter,
  align = "right",
}: {
  chapter: ChapterItem;
  align?: "left" | "right";
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeProd = chapter.products[selectedIdx % chapter.products.length];

  return (
    <div className="relative lg:min-h-[145vh] bg-[#181412]">
      {/* Sticky Full-Bleed Landscape Banner */}
      <div className="relative h-[320px] sm:h-[420px] lg:sticky lg:top-0 lg:h-screen w-full overflow-hidden">
        <Image
          src={chapter.bannerImage}
          alt={chapter.title}
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      {/* Scrolling White Product Panel (Right or Left) */}
      <div
        className={`relative z-10 lg:w-1/2 ${
          align === "left" ? "lg:mr-auto" : "lg:ml-auto"
        } lg:-mt-[50vh] bg-white min-h-[540px] lg:min-h-[95vh] p-6 sm:p-10 lg:p-14 flex flex-col justify-center gap-8 shadow-2xl`}
      >
        <div className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8a6523] font-semibold">
            {chapter.eyebrow}
          </p>
          <h3 className="font-heading text-3xl sm:text-4xl font-bold text-[#1a1a1a]">
            {chapter.title}
          </h3>
          <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-md">
            {chapter.description}
          </p>
        </div>

        {/* Vertical Thumbnails + Active Product Switcher */}
        <div className="flex flex-col sm:flex-row gap-4 items-stretch">
          <div className="flex sm:flex-col gap-2.5 shrink-0">
            {chapter.products.map((prod, idx) => (
              <button
                key={prod.slug}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                aria-label={prod.name}
                className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                  idx === selectedIdx
                    ? "border-[#1a1a1a] shadow-sm"
                    : "border-[#e5dfd5] opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={prod.image}
                  alt={prod.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>

          <Link
            href={`/product/${activeProd.slug}`}
            className="group relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-xl overflow-hidden bg-tile border border-[#ebe3d5]"
          >
            <Image
              src={activeProd.image}
              alt={activeProd.name}
              fill
              sizes="450px"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white flex items-center justify-between">
              <span className="text-sm font-semibold truncate">
                {activeProd.name}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </div>
          </Link>
        </div>

        {/* Dots + Explore Chapter */}
        <div className="flex items-center justify-between pt-2 border-t border-[#f0ece4]">
          <div className="flex items-center gap-1">
            {chapter.products.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                aria-label={`Select ${p.name}`}
                onClick={() => setSelectedIdx(idx)}
                className="p-2 flex items-center justify-center"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    idx === selectedIdx ? "w-6 bg-accent" : "w-2 bg-[#d8d0c4]"
                  }`}
                />
              </button>
            ))}
          </div>
          <Link
            href={chapter.href}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1a1a1a] hover:text-accent transition inline-flex items-center gap-1.5"
          >
            <span>Explore Chapter</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function StickyChaptersShowcase() {
  return (
    <section aria-label="Curated Jewellery Chapters">
      {CHAPTERS.map((chapter, idx) => (
        <ChapterBlock
          key={chapter.id}
          chapter={chapter}
          align={idx % 2 === 1 ? "left" : "right"}
        />
      ))}
    </section>
  );
}
