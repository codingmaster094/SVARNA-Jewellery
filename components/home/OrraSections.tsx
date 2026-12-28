"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Award,
  Sparkles,
  RotateCcw,
  Truck,
  Gem,
  PhoneCall,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { ProductDTO } from "@/types/store";
import ProductCard from "@/components/product/ProductCard";

interface CategoryTile {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

interface CollectionTile {
  _id: string;
  name: string;
  slug: string;
  tagline?: string;
  bannerImage?: string;
}

function CarouselArrows({
  onPrev,
  onNext,
}: {
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous items"
        className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#e5dfd5] shadow-md items-center justify-center text-[#1a1a1a] hover:bg-black hover:text-white transition"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next items"
        className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#e5dfd5] shadow-md items-center justify-center text-[#1a1a1a] hover:bg-black hover:text-white transition"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </>
  );
}

export function ProductCarouselRow({
  title,
  subtitle,
  products,
  bandClass = "bg-white",
  underline = false,
}: {
  title: string;
  subtitle?: string;
  products: ProductDTO[];
  bandClass?: string;
  underline?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollBy = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section className={`${bandClass} py-12 sm:py-14`}>
      <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-7">
        <div className="text-center space-y-2">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
            {title}
          </h2>
          {underline && (
            <div className="w-14 h-[2px] bg-accent mx-auto rounded-full" />
          )}
          {subtitle && (
            <p className="text-xs sm:text-sm text-muted max-w-xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        <div className="relative">
          <CarouselArrows onPrev={() => scrollBy(-1)} onNext={() => scrollBy(1)} />
          <div
            ref={trackRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {products.map((p) => (
              <div
                key={p._id}
                className="w-[45%] sm:w-[30%] md:w-[23.5%] lg:w-[18.8%] shrink-0 snap-start"
              >
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LatestIntroductionsSplit({
  products,
}: {
  products: ProductDTO[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  if (products.length === 0) return null;

  const scrollBy = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  };

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="w-full px-4 sm:px-6 lg:px-[60px] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Vertical Editorial Promo Banner */}
        <Link
          href="/shop?sort=newest"
          className="lg:col-span-4 relative aspect-[4/3] lg:aspect-[3/4] rounded-xl overflow-hidden group shadow-sm"
        >
          <Image
            src="/images/banners/latest-introductions.avif"
            alt="Latest Introductions"
            fill
            sizes="(max-width: 1024px) 100vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute bottom-6 inset-x-6 text-white space-y-2">
            <span className="inline-block px-2.5 py-0.5 bg-white/20 backdrop-blur-sm text-[10px] uppercase tracking-widest font-semibold rounded">
              New Arrivals
            </span>
            <h3 className="font-heading text-2xl sm:text-3xl font-bold leading-snug">
              Latest Introductions
            </h3>
            <p className="text-xs sm:text-sm text-white/85">
              From festive sparkle to everyday signature essentials.
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider pt-1 border-b border-white/70 pb-0.5">
              Explore New <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        {/* Right Product Carousel */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
                Fresh From Our Studio
              </h2>
              <p className="text-xs sm:text-sm text-muted mt-1">
                Handcrafted new designs curated for timeless elegance.
              </p>
            </div>
            <Link
              href="/shop?sort=newest"
              className="text-xs font-semibold uppercase tracking-wider text-[#1a1a1a] hover:text-accent transition whitespace-nowrap"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="relative">
            <CarouselArrows onPrev={() => scrollBy(-1)} onNext={() => scrollBy(1)} />
            <div
              ref={trackRef}
              className="flex gap-4 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {products.map((p) => (
                <div
                  key={p._id}
                  className="w-[45%] sm:w-[30%] lg:w-[23.5%] shrink-0 snap-start"
                >
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FEATURED_COLLECTION_SLIDES = [
  {
    _id: "kalamkari",
    name: "Kalamkari Collection",
    href: "/collections/bridal",
    image: "https://cdn.orra.co.in/media/wysiwyg/web_banners/930x510_Pix_Kalamkari.jpg",
  },
  {
    _id: "mandala",
    name: "Mandala Collection",
    href: "/collections/festive",
    image: "https://cdn.orra.co.in/media/wysiwyg/web_banners/930x510_Pix_Mandala.jpg",
  },
  {
    _id: "waves",
    name: "Waves Collection",
    href: "/collections/daily-wear",
    image: "https://cdn.orra.co.in/media/wysiwyg/web_banners/930_x_510_Pix_Waves_1_.jpg",
  },
  {
    _id: "shades",
    name: "Shades Collection",
    href: "/collections/minimal-gold",
    image: "https://cdn.orra.co.in/media/wysiwyg/web_banners/930x510_Pix_Shades.jpg",
  },
  {
    _id: "cosmos",
    name: "Cosmos Collection",
    href: "/collections",
    image: "https://cdn.orra.co.in/media/wysiwyg/web_banners/928_X_520_Cosmos_KV.jpg",
  },
  {
    _id: "madhumalti",
    name: "Madhumalti Collection",
    href: "/collections/gift-under-999",
    image: "https://cdn.orra.co.in/media/wysiwyg/web_banners/930_X_520_Madhumalti.jpg",
  },
];

const SHOP_CATEGORY_CARDS = [
  {
    name: "Rings",
    href: "/category/rings",
    image:
      "https://thejewelhouse.com/cdn/shop/files/Which_ring_is_your_favorite.jpg?v=1784546010&width=600",
  },
  {
    name: "Pendants",
    href: "/category/pendants",
    image:
      "https://thejewelhouse.com/cdn/shop/files/ChatGPT_Image_Jul_20_2026_05_02_21_PM.png?v=1784547171&width=600",
  },
  {
    name: "Studs",
    href: "/category/earrings",
    image:
      "https://thejewelhouse.com/cdn/shop/files/ChatGPT_Image_Jul_20_2026_05_58_02_PM.png?v=1784550505&width=600",
  },
  {
    name: "Necklaces",
    href: "/category/necklaces",
    image:
      "https://thejewelhouse.com/cdn/shop/files/ChatGPT_Image_Jul_20_2026_05_24_12_PM.png?v=1784548475&width=600",
  },
  {
    name: "Bracelets",
    href: "/category/bracelets",
    image:
      "https://thejewelhouse.com/cdn/shop/files/ChatGPT_Image_Jul_20_2026_05_34_02_PM.png?v=1784549110&width=600",
  },
  {
    name: "Bangles",
    href: "/category/bangles",
    image:
      "https://thejewelhouse.com/cdn/shop/files/ChatGPT_Image_Jul_20_2026_05_30_39_PM.png?v=1784548882&width=600",
  },
];

export function ShopByCategoriesSection({
  categories,
}: {
  categories: CategoryTile[];
}) {
  void categories;

  return (
    <section className="bg-white py-12 sm:py-16 overflow-hidden">
      <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-8">
        <div className="text-center space-y-2.5">
          <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
            <span className="h-px flex-1 bg-[#1a1a1a]/30" />
            <h2 className="font-heading text-lg sm:text-xl font-semibold tracking-[0.18em] text-[#1a1a1a] uppercase whitespace-nowrap">
              SHOP BY CATEGORY
            </h2>
            <span className="h-px flex-1 bg-[#1a1a1a]/30" />
          </div>
          <p className="text-xs sm:text-sm text-[#4a4a4a]">
            Experience the sparkle of Diamond jewellery and indulge in the magic of every place
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {SHOP_CATEGORY_CARDS.map((card, idx) => (
            <motion.div
              key={card.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.05, ease: "easeOut" }}
            >
              <Link
                href={card.href}
                className="group relative block aspect-[3/4] rounded-lg overflow-hidden bg-[#f5f2ed] shadow-sm hover:shadow-lg transition-all"
              >
                <Image
                  src={card.image}
                  alt={card.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <h3 className="absolute bottom-3.5 inset-x-3 text-center font-heading text-sm sm:text-[15px] font-semibold tracking-[0.14em] uppercase text-white">
                  {card.name}
                </h3>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CollectionsPeekCarousel({
  collections,
}: {
  collections: CollectionTile[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const slides =
    FEATURED_COLLECTION_SLIDES.length > 0
      ? FEATURED_COLLECTION_SLIDES
      : collections.map((c) => ({
          _id: c._id,
          name: c.name,
          href: `/collections/${c.slug}`,
          image: c.bannerImage || "/images/placeholder.jpg",
        }));

  const total = slides.length;

  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % total);
    }, 6000);
    return () => clearInterval(timer);
  }, [total]);

  if (total === 0) return null;

  const getCircularOffset = (idx: number) => {
    let diff = idx - (activeIdx % total);
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section ref={containerRef} className="relative z-0 isolate bg-white py-12 sm:py-16 overflow-hidden">
      <div className="flex flex-col justify-center">
        <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-[60px] space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
              Our Collections
            </h2>
            <p className="text-xs sm:text-sm text-muted max-w-xl mx-auto">
              Signature jewellery edits crafted to celebrate every milestone.
            </p>
          </div>

          {/* 3D Stacked Center-Focused Carousel (ORRA Style) */}
          <div className="relative h-[220px] sm:h-[310px] lg:h-[384px] w-full overflow-hidden">
          {slides.map((slide, idx) => {
            const offset = getCircularOffset(idx);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const scale =
              absOffset === 0
                ? 1
                : absOffset === 1
                  ? 0.88
                  : absOffset === 2
                    ? 0.76
                    : 0.64;
            const opacity =
              absOffset === 0
                ? 1
                : absOffset === 1
                  ? 0.8
                  : absOffset === 2
                    ? 0.6
                    : 0;
            const zIndex = 100 - absOffset;
            const translatePx = offset * 224;

            return (
              <div
                key={slide._id}
                aria-hidden={absOffset >= 3}
                style={{
                  transform: `translateX(calc(-50% + ${translatePx}px)) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className="absolute top-0 left-1/2 h-full w-[88vw] max-w-[698px] rounded-2xl overflow-hidden shadow-lg transition-all duration-500 ease-out"
              >
                {isCenter ? (
                  <Link href={slide.href} className="block relative w-full h-full">
                    <Image
                      src={slide.image}
                      alt={slide.name}
                      fill
                      sizes="(max-width: 768px) 90vw, 700px"
                      className="object-cover"
                    />
                  </Link>
                ) : (
                  <button
                    type="button"
                    tabIndex={absOffset >= 3 ? -1 : 0}
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`View ${slide.name}`}
                    className="block relative w-full h-full cursor-pointer"
                  >
                    <Image
                      src={slide.image}
                      alt={slide.name}
                      fill
                      sizes="(max-width: 768px) 90vw, 700px"
                      className="object-cover"
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Controls + Gold Dots */}
        {total > 1 && (
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous collection"
              onClick={() =>
                setActiveIdx((prev) => (prev - 1 + total) % total)
              }
              className="w-8 h-8 rounded-full border border-[#ddd5c8] flex items-center justify-center text-[#1a1a1a] hover:bg-black hover:text-white transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              {slides.map((c, idx) => (
                <button
                  key={c._id}
                  type="button"
                  aria-label={`View ${c.name}`}
                  onClick={() => setActiveIdx(idx)}
                  className="p-2 flex items-center justify-center"
                >
                  <span
                    className={`block h-2 rounded-full transition-all ${
                      idx === activeIdx % total
                        ? "w-6 bg-accent"
                        : "w-2 bg-[#d8d0c4]"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-label="Next collection"
              onClick={() => setActiveIdx((prev) => (prev + 1) % total)}
              className="w-8 h-8 rounded-full border border-[#ddd5c8] flex items-center justify-center text-[#1a1a1a] hover:bg-black hover:text-white transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}

const FILTER_TABS = [
  { label: "All", slug: "all" },
  { label: "Necklaces", slug: "necklaces" },
  { label: "Studs", slug: "earrings" },
  { label: "Rings", slug: "rings" },
  { label: "Bangles", slug: "bangles" },
  { label: "Bridal Sets", slug: "bridal-sets" },
];

export function MostLovedTabbedCarousel({
  products,
  categories = [],
}: {
  products: ProductDTO[];
  categories?: CategoryTile[];
}) {
  const [activeTab, setActiveTab] = useState("all");
  const trackRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const tabs =
    categories.length > 0
      ? [
          { label: "All", slug: "all" },
          ...categories.map((c) => ({ label: c.name, slug: c.slug })),
        ]
      : FILTER_TABS;

  const visibleProducts =
    activeTab === "all"
      ? products
      : products.filter((p) => p.categorySlug === activeTab);

  const scrollBy = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  const handleTabClick = (slug: string) => {
    setActiveTab(slug);
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-7">
        <div className="text-center space-y-2">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
            Our Most Loved Designs
          </h2>
          <p className="text-xs sm:text-sm text-muted">
            Patron-favorite jewellery pieces across every signature category.
          </p>
        </div>

        {/* ORRA-style Pill Filter Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => handleTabClick(tab.slug)}
                className={`px-5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  isActive
                    ? "bg-black text-white"
                    : "bg-white text-[#333333] border border-[#e1e1e1] hover:border-black"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {visibleProducts.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted">
            No products found in this category yet.
          </div>
        ) : (
          <div className="relative">
            <CarouselArrows onPrev={() => scrollBy(-1)} onNext={() => scrollBy(1)} />
            <div
              ref={trackRef}
              className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {visibleProducts.map((p) => (
                <div
                  key={p._id}
                  className="w-[45%] sm:w-[30%] md:w-[23.5%] lg:w-[18.8%] shrink-0 snap-start"
                >
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const PROMISES = [
  { icon: RotateCcw, label: "7 Days Easy Return" },
  { icon: Award, label: "Certified Craftsmanship" },
  { icon: Gem, label: "22K Gold-Plated Finish" },
  { icon: ShieldCheck, label: "Skin-Safe & Anti-Tarnish" },
  { icon: Sparkles, label: "Custom Engraving" },
  { icon: Truck, label: "Free Shipping ₹999+" },
];

export function PromisesStrip() {
  return (
    <section className="bg-white py-12 sm:py-14 border-y border-[#eee6da]">
      <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
            Svarna Promises – Excellence You Can Trust
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 text-center">
          {PROMISES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="w-16 h-16 rounded-full bg-white border border-accent/60 shadow-sm flex items-center justify-center group-hover:border-[#1a1a1a] group-hover:shadow-md transition">
                  <Icon className="w-7 h-7 text-accent stroke-[1.5]" />
                </div>
                <p className="text-xs sm:text-[13px] font-medium text-[#1a1a1a] leading-snug max-w-[130px]">
                  {item.label}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const OCCASIONS = [
  {
    name: "Wedding",
    href: "/collections/bridal",
    image: "/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg",
  },
  {
    name: "Festive",
    href: "/collections/festive",
    image: "/images/bangles/classic-round-30-pointer-solitaire-diamond-lab-grown-diamond-bangle_1.jpg",
  },
  {
    name: "Anniversary",
    href: "/shop?occasion=Anniversary",
    image: "/images/rings/asscher-10ct-solitaire-lab-grown-diamond-ring-with-baguette-diamond-accents_1.jpg",
  },
  {
    name: "Daily Elegance",
    href: "/collections/daily-wear",
    image: "/images/pendants/butterfly-bloom-marquise-pear-lab-grown-diamond-pendant_1.png",
  },
];

export function OccasionsSection() {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
            Extraordinary Gifts for Every Occasion
          </h2>
          <p className="text-xs sm:text-sm text-muted">
            Thoughtfully crafted jewellery for life&apos;s cherished moments.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {OCCASIONS.map((occ, idx) => (
            <motion.div
              key={occ.name}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
            >
              <Link
                href={occ.href}
                className="group relative block aspect-[3/4] rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow"
              >
                <Image
                  src={occ.image}
                  alt={occ.name}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-4 inset-x-4 flex justify-center">
                  <span className="px-5 py-2 rounded-lg bg-[#f6ece0]/95 text-[#1a1a1a] font-heading text-sm sm:text-base font-bold shadow-sm group-hover:bg-white transition">
                    {occ.name}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HelpAndExploreSection({
  categories,
}: {
  categories: CategoryTile[];
}) {
  const topSix = categories.slice(0, 6);

  return (
    <>
      {/* Concierge Help Cards (White Band) */}
      <section className="bg-white py-12 sm:py-14">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-7">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a] text-center">
            Find Your Perfect Sparkle – We&apos;re Here to Help!
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
            <Link
              href="/track-order"
              className="flex items-center justify-between p-5 rounded-xl bg-white border border-[#ebe3d5] hover:border-accent transition group"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-blush flex items-center justify-center text-[#1a1a1a]">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-heading text-base font-bold text-[#1a1a1a]">
                    Call Us (Toll Free)
                  </p>
                  <p className="text-xs text-muted">1800-266-1888 · Mon–Sat</p>
                </div>
              </div>
              <span className="w-8 h-8 rounded-full border border-[#d6ccbc] flex items-center justify-center group-hover:bg-black group-hover:text-white transition">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href="/shop"
              className="flex items-center justify-between p-5 rounded-xl bg-white border border-[#ebe3d5] hover:border-accent transition group"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-blush flex items-center justify-center text-[#1a1a1a]">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-heading text-base font-bold text-[#1a1a1a]">
                    Personal Styling Help
                  </p>
                  <p className="text-xs text-muted">Curated bridal &amp; gifting</p>
                </div>
              </div>
              <span className="w-8 h-8 rounded-full border border-[#d6ccbc] flex items-center justify-center group-hover:bg-black group-hover:text-white transition">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Explore More Timeless Designs (6-Column Luxury Category Grid) */}
      {topSix.length > 0 && (
        <section className="bg-white py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-8">
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#b8892a] font-semibold">
                Curated Categories
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
                Explore More Timeless Designs
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
              {topSix.map((cat, idx) => (
                <motion.div
                  key={cat._id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  whileHover={{ y: -5 }}
                >
                  <Link
                    href={`/category/${cat.slug}`}
                    className="group block rounded-2xl overflow-hidden bg-white border border-[#e5dfd5] hover:border-[#b8892a] shadow-sm hover:shadow-lg transition-all duration-300"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#fcfaf7]">
                      <Image
                        src={
                          (
                            {
                              pendants:
                                "/images/pendants/butterfly-bloom-marquise-pear-lab-grown-diamond-pendant_1.png",
                              necklaces:
                                "/images/necklaces/20-pointer-round-lab-grown-diamond-tennis-necklace_1.jpg",
                              earrings:
                                "/images/stude/3ct-oval-lab-grown-diamond-stud-earrings_1.png",
                              rings:
                                "/images/rings/asscher-10ct-solitaire-lab-grown-diamond-ring-with-baguette-diamond-accents_1.jpg",
                              bracelets:
                                "/images/bracelets/1-ct-each-round-lab-grown-diamond-tennis-bracelet_1.png",
                              bangles:
                                "/images/bangles/classic-round-30-pointer-solitaire-diamond-lab-grown-diamond-bangle_1.jpg",
                            } as Record<string, string>
                          )[cat.slug] ||
                          cat.image ||
                          "/images/placeholder.jpg"
                        }
                        alt={cat.name}
                        fill
                        sizes="220px"
                        className="object-contain p-4 group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="px-3 py-3 bg-white border-t border-[#f0ece4] flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-semibold text-[#1a1a1a] group-hover:text-[#b8892a] transition">
                        {cat.name}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#b8892a] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
