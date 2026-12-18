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
    desc: "Chokers & harams",
    image: "/images/products/ADIYA-KYRA-GOLD-NECKLACE.jpg",
  },
  {
    name: "Earrings",
    slug: "earrings",
    desc: "Jhumkas & studs",
    image: "/images/products/AKSHAINIE-GOLD-JHUMKA.jpg",
  },
  {
    name: "Rings",
    slug: "rings",
    desc: "Solitaires & bands",
    image: "/images/products/AVA-EMERALD-RING.jpg",
  },
  {
    name: "Bracelets",
    slug: "bracelets",
    desc: "Chains & cuffs",
    image: "/images/products/CINZIA-BLUE-SAPPHIRE-BRACELET.jpg",
  },
  {
    name: "Bangles",
    slug: "bangles",
    desc: "Kadas & bangles",
    image: "/images/products/bombay-jewellery1.jpg",
  },
  {
    name: "Anklets",
    slug: "anklets",
    desc: "Silver & payals",
    image: "/images/products/anklet06.jpg",
  },
  {
    name: "Maangtikka",
    slug: "maangtikka",
    desc: "Passa & naths",
    image: "/images/products/ARWA-MUDHRA-GOLD-NATH.jpg",
  },
  {
    name: "Bridal Sets",
    slug: "bridal-sets",
    desc: "Wedding sets",
    image: "/images/products/50-pavan-wedding-gold-set1.jpg",
  },
  {
    name: "Gifting",
    slug: "gifting",
    desc: "Gifts under ₹999",
    image: "/images/products/avian-butterfly-diamond-pendant.jpg",
  },
];

const COLLECTIONS = [
  { name: "Bridal Edit", slug: "bridal" },
  { name: "Festive Glow", slug: "festive" },
  { name: "Daily Wear", slug: "daily-wear" },
  { name: "Minimal Gold", slug: "minimal-gold" },
  { name: "Gift Under ₹999", slug: "gift-under-999" },
];

const MATERIALS = ["Gold-plated", "Kundan", "Silver", "Pearl", "Oxidised"];

export default function MegaMenu({
  open,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  open: boolean;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-full pt-1 w-[94vw] max-w-5xl z-50"
        >
          <div className="bg-white rounded-3xl shadow-2xl border border-accent/40 p-6 lg:p-7">
            <div className="grid grid-cols-12 gap-6">
              {/* Column 1-7: Categories with Images */}
              <div className="col-span-7">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-accent/20">
                  <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                    Shop by Category
                  </p>
                  <Link
                    href="/shop"
                    onClick={onClose}
                    className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    View All <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {MEGA_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="group flex items-center gap-2.5 p-2 rounded-2xl hover:bg-cream border border-transparent hover:border-accent/35 transition"
                    >
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-blush border border-accent/30 shrink-0">
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          sizes="48px"
                          className="object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-primary group-hover:text-primary-dark truncate">
                          {cat.name}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {cat.desc}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Column 8-9: Collections & Materials */}
              <div className="col-span-2 border-l border-accent/20 pl-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-accent font-semibold mb-2.5">
                    Collections
                  </p>
                  <ul className="space-y-1.5">
                    {COLLECTIONS.map((col) => (
                      <li key={col.slug}>
                        <Link
                          href={`/collections/${col.slug}`}
                          onClick={onClose}
                          className="text-sm text-ink hover:text-primary font-medium transition block py-0.5"
                        >
                          {col.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-accent/20">
                  <p className="text-xs uppercase tracking-[0.18em] text-accent font-semibold mb-2">
                    By Material
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {MATERIALS.map((mat) => (
                      <Link
                        key={mat}
                        href={`/shop?material=${encodeURIComponent(mat)}`}
                        onClick={onClose}
                        className="px-2.5 py-1 rounded-full bg-cream border border-accent/30 text-[11px] font-medium text-ink hover:border-primary hover:text-primary transition"
                      >
                        {mat}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Column 10-12: Featured Editorial Visual Card */}
              <div className="col-span-3 flex flex-col gap-3">
                <Link
                  href="/collections/bridal"
                  onClick={onClose}
                  className="group relative flex-1 min-h-[200px] rounded-2xl overflow-hidden border border-accent/40 shadow-md"
                >
                  <Image
                    src="/images/products/dulhan-jewellery1.jpg"
                    alt="The Royal Bridal Edit"
                    fill
                    sizes="260px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/30 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent text-primary text-[10px] font-bold tracking-wider uppercase">
                      <Sparkles className="w-3 h-3" /> New Season
                    </span>
                  </div>
                  <div className="absolute bottom-3.5 inset-x-3.5 text-white">
                    <p className="font-heading text-xl font-bold leading-tight">
                      The Royal Bridal Edit
                    </p>
                    <p className="text-[11px] text-cream/85 mt-0.5 inline-flex items-center gap-1 group-hover:underline">
                      Explore Collection <ArrowRight className="w-3 h-3" />
                    </p>
                  </div>
                </Link>

                <Link
                  href="/shop?offerOnly=true"
                  onClick={onClose}
                  className="group flex items-center gap-3 p-2.5 rounded-2xl bg-blush/70 border border-accent/35 hover:border-primary transition"
                >
                  <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-accent/30">
                    <Image
                      src="/images/products/CELINE-RUBY-PENDANT.jpg"
                      alt="Festive Offers"
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-sale">Festive Deals</p>
                    <p className="text-[11px] text-primary font-medium truncate">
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
