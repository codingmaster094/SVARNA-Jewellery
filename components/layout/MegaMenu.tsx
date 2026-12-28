"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export const MEGA_CATEGORIES = [
  {
    name: "Necklaces",
    slug: "necklaces",
    desc: "Tennis & diamond necklaces",
    image:
      "/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg",
  },
  {
    name: "Studs",
    slug: "earrings",
    desc: "Solitaire & diamond studs",
    image:
      "/images/stude/3ct-oval-lab-grown-diamond-stud-earrings_1.png",
  },
  {
    name: "Rings",
    slug: "rings",
    desc: "Solitaires & bands",
    image:
      "/images/rings/asscher-10ct-solitaire-lab-grown-diamond-ring-with-baguette-diamond-accents_1.jpg",
  },
  {
    name: "Bangles",
    slug: "bangles",
    desc: "Diamond bangles & kadas",
    image:
      "/images/bangles/classic-round-30-pointer-solitaire-diamond-lab-grown-diamond-bangle_1.jpg",
  },
  {
    name: "Bracelets",
    slug: "bracelets",
    desc: "Tennis & diamond bracelets",
    image:
      "/images/bracelets/1-ct-each-round-lab-grown-diamond-tennis-bracelet_1.png",
  },
  {
    name: "Pendants",
    slug: "pendants",
    desc: "Solitaire & floral pendants",
    image:
      "/images/pendants/butterfly-bloom-marquise-pear-lab-grown-diamond-pendant_1.png",
  },
];

const COLLECTIONS = [
  { name: "Solitaire Edit", slug: "solitaire" },
  { name: "Festive Glow", slug: "festive" },
  { name: "Bridal Edit", slug: "bridal" },
  { name: "Daily Wear", slug: "daily-wear" },
  { name: "Gifting", slug: "gifting" },
];

const MATERIALS = ["18K Gold & Lab-Grown Diamond", "Gold-plated", "Silver"];

export default function MegaMenu({
  open,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  open: boolean;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.99 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className="hidden lg:block absolute left-0 right-0 top-full z-50 px-6 xl:px-[60px] pt-2"
        >
          <div className="w-full max-w-[1440px] mx-auto bg-[linear-gradient(135deg,#fff6d6_0%,#f1d382_35%,#d4a83f_70%,#f7e2a6_100%)] text-[#1a1a1a] rounded-2xl shadow-[0_24px_60px_rgba(184,137,42,0.38)] border border-[#b8892a]/70 overflow-hidden">
            <div className="p-6 xl:p-7 grid grid-cols-12 gap-7">
              {/* Left: Categories 3x2 */}
              <div className="col-span-7 space-y-4">
                <div className="flex items-center justify-between border-b border-[#c8a24b]/30 pb-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a6518]">
                    Shop By Category
                  </p>
                  <Link
                    href="/shop"
                    onClick={onClose}
                    className="text-xs font-semibold text-[#1a1a1a]/85 hover:text-[#8a6518] inline-flex items-center gap-1 transition"
                  >
                    View All <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {MEGA_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="group flex items-center gap-3 p-2.5 rounded-xl bg-white/50 hover:bg-white/60 border border-[#c8a24b]/30 hover:border-[#d4af37]/60 transition-all"
                    >
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-white shrink-0">
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1.5 group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#1a1a1a] group-hover:text-[#8a6518] transition truncate">
                          {cat.name}
                        </p>
                        <p className="text-[11px] text-[#5c4a24] truncate">
                          {cat.desc}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Middle: Collections & Materials */}
              <div className="col-span-2 border-l border-[#c8a24b]/30 pl-6 flex flex-col justify-between space-y-5">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a6518]">
                    Collections
                  </p>
                  <ul className="space-y-1.5">
                    {COLLECTIONS.map((col) => (
                      <li key={col.slug}>
                        <Link
                          href={`/collections/${col.slug}`}
                          onClick={onClose}
                          className="text-sm text-[#1a1a1a]/85 hover:text-[#8a6518] font-medium transition block py-0.5"
                        >
                          {col.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-[#c8a24b]/30">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a6518]">
                    By Color
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        name: "Gold",
                        swatch:
                          "linear-gradient(135deg, #f5e6b3, #c8a24b, #b38728)",
                      },
                      {
                        name: "Rose Gold",
                        swatch:
                          "linear-gradient(135deg, #f7d6c6, #c9856b, #b06c53)",
                      },
                      {
                        name: "Silver",
                        swatch:
                          "linear-gradient(135deg, #f3f4f6, #9ca3af, #6b7280)",
                      },
                    ].map((c) => (
                      <Link
                        key={c.name}
                        href={`/shop?color=${encodeURIComponent(c.name)}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 hover:bg-[#d4af37] hover:text-[#1c1614] text-[11px] font-medium text-[#1a1a1a] transition border border-[#c8a24b]/30"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                          style={{ background: c.swatch }}
                        />
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Featured Promo */}
              <div className="col-span-3 flex flex-col gap-3">
                <Link
                  href="/collections/bridal"
                  onClick={onClose}
                  className="group relative flex-1 min-h-[190px] rounded-xl overflow-hidden border border-[#c8a24b]/30 shadow-sm"
                >
                  <Image
                    src="/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg"
                    alt="The Royal Bridal Edit"
                    fill
                    sizes="280px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#d4af37] text-[#1c1614] text-[10px] font-bold tracking-wider uppercase">
                      <Sparkles className="w-3 h-3" /> Featured
                    </span>
                  </div>
                  <div className="absolute bottom-3.5 inset-x-3.5 text-white">
                    <p className="font-heading text-lg font-bold leading-tight">
                      The Royal Bridal Edit
                    </p>
                    <p className="text-[11px] text-[#1a1a1a]/85 mt-0.5 inline-flex items-center gap-1 group-hover:underline">
                      Explore Collection <ArrowRight className="w-3 h-3" />
                    </p>
                  </div>
                </Link>

                <Link
                  href="/shop?offerOnly=true"
                  onClick={onClose}
                  className="group flex items-center gap-3 p-2.5 rounded-xl bg-white/60 border border-[#c8a24b]/30 hover:border-[#d4af37] transition"
                >
                  <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-white">
                    <Image
                      src="/images/pendants/butterfly-bloom-marquise-pear-lab-grown-diamond-pendant_1.png"
                      alt="Festive Offers"
                      fill
                      sizes="44px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#8a6518]">Festive Deals</p>
                    <p className="text-[11px] text-[#1a1a1a]/85 font-medium truncate">
                        Up to 30% Off + Free Gift
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
