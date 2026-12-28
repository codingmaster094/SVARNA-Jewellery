import React from "react";
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/db";
import Banner from "@/models/Banner";
import Category from "@/models/Category";
import Collection from "@/models/Collection";
import Offer from "@/models/Offer";
import Reel from "@/models/Reel";
import { getBestSellers, queryProducts } from "@/services/product-service";
import { computeEffectiveOffer } from "@/services/offer-service";
import HeroSlider, { BannerItem } from "@/components/home/HeroSlider";
import DealCountdown, { DealProps } from "@/components/home/DealCountdown";
import ReelsCarousel, { ReelItem } from "@/components/home/ReelsCarousel";
import TestimonialsAndTrust from "@/components/home/Testimonials";
import {
  ProductCarouselRow,
  ShopByCategoriesSection,
  LatestIntroductionsSplit,
  CollectionsPeekCarousel,
  MostLovedTabbedCarousel,
  PromisesStrip,
  OccasionsSection,
  HelpAndExploreSection,
} from "@/components/home/OrraSections";
import ScrollZoomShowcase from "@/components/home/ScrollZoomShowcase";
import {
  ParallaxIntroSection,
  StickyChaptersShowcase,
} from "@/components/home/VeroniqueSections";
import { ProductDTO } from "@/types/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let banners: BannerItem[] = [];
  let categories: Array<{ _id: string; name: string; slug: string; image?: string }> = [];
  let collections: Array<{
    _id: string;
    name: string;
    slug: string;
    tagline?: string;
    bannerImage?: string;
  }> = [];
  let newArrivals: ProductDTO[] = [];
  let bestSellers: ProductDTO[] = [];
  let mostLovedCatalog: ProductDTO[] = [];
  let reels: ReelItem[] = [];
  let dealsData: DealProps[] = [];

  try {
    await connectDB();
    const now = new Date();

    const [
      bannerDocs,
      catDocs,
      colDocs,
      newRes,
      bestRes,
      catalogRes,
      dealDocs,
      reelDocs,
    ] = await Promise.all([
      Banner.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).limit(9).lean(),
      Collection.find({ isActive: true }).sort({ displayOrder: 1 }).limit(5).lean(),
      queryProducts({ sort: "newest", limit: 8 }),
      getBestSellers(8),
      queryProducts({ sort: "popularity", limit: 150 }),
      Offer.find({
        isActive: true,
        isDealOfTheDay: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
      })
        .sort({ createdAt: -1 })
        .populate("targetProduct", "name slug images price mrp categorySlug")
        .lean(),
      Reel.find({ isActive: true })
        .populate("product", "name slug")
        .sort({ displayOrder: 1 })
        .limit(8)
        .lean(),
    ]);

    banners = bannerDocs.map((b) => ({ ...b, _id: b._id.toString() }));
    categories = catDocs.map((c) => ({ ...c, _id: c._id.toString() }));
    collections = colDocs.map((c) => ({ ...c, _id: c._id.toString() }));
    newArrivals = newRes.products as unknown as ProductDTO[];
    bestSellers = bestRes as unknown as ProductDTO[];
    mostLovedCatalog = catalogRes.products as unknown as ProductDTO[];
    reels = reelDocs.map((r) => ({
      _id: r._id.toString(),
      title: r.title,
      videoUrl: r.videoUrl,
      thumbnailUrl: r.thumbnailUrl,
      caption: r.caption,
      product: r.product as unknown as { name: string; slug: string } | null,
    }));

    dealsData = dealDocs.map((dealDoc) => {
      const prod = dealDoc.targetProduct as unknown as {
        _id: { toString(): string };
        name: string;
        slug: string;
        images?: string[];
        price: number;
        mrp: number;
        categorySlug: string;
      } | null;

      const offerInfo = prod
        ? computeEffectiveOffer(prod, [dealDoc as never])
        : null;

      return {
        _id: dealDoc._id.toString(),
        title: dealDoc.title,
        badgeText: dealDoc.badgeText,
        endDate: dealDoc.endDate.toISOString(),
        product: prod
          ? {
              name: prod.name,
              slug: prod.slug,
              image: prod.images?.[0] || "/images/placeholder.jpg",
              price: offerInfo ? offerInfo.effectivePrice : prod.price,
              mrp: Math.max(prod.mrp, prod.price),
            }
          : null,
      };
    });
  } catch {
    // Graceful fallback when MONGODB_URI is not configured yet
  }

  const allProductsCombined =
    mostLovedCatalog.length > 0
      ? mostLovedCatalog
      : [
          ...bestSellers,
          ...newArrivals.filter(
            (n) => !bestSellers.some((b) => b._id === n._id)
          ),
        ];

  return (
    <div id="top" className="bg-white">
      {/* Mobile-Only Story-Style Category Strip (ORRA Mobile Style) */}
      {/* 1. Hero Banner Carousel */}
      <HeroSlider banners={banners} />

      {/* Mobile-Only Quick Category Strip (Below Hero) */}
      {categories.length > 0 && (
        <section className="md:hidden bg-white py-4 border-b border-[#f0ece4]">
          <div className="flex gap-3 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories
              .filter((cat) =>
                [
                  "pendants",
                  "necklaces",
                  "earrings",
                  "rings",
                  "bracelets",
                  "bangles",
                ].includes(cat.slug)
              )
              .map((cat) => {
              const catImg =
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
                (cat.image || "/images/placeholder.jpg").replace(
                  /^\/images\/earrings\//,
                  "/images/stude/"
                );
              return (
                <Link
                  key={cat._id}
                  href={`/category/${cat.slug}`}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-18"
                >
                  <div className="relative w-18 h-20 rounded-xl overflow-hidden bg-[#fcfaf7] border border-[#ece6dc]">
                    <Image
                      src={catImg}
                      alt={cat.name}
                      fill
                      sizes="72px"
                      className="object-contain p-1.5"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#1a1a1a] text-center truncate w-full">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Most-Loved Designs Top Strip (Warm Cream Band) */}
      <ProductCarouselRow
        title="Most-Loved Designs"
        products={bestSellers}
        bandClass="bg-white"
        underline
      />

      {/* 3. Shop By Categories — Scroll Zoom Bento Grid (White Band) */}
      <ShopByCategoriesSection categories={categories} />

      {/* 4. Latest Introductions (2-Column Split on Warm Cream Band) */}
      <LatestIntroductionsSplit products={newArrivals} />

      {/* Scroll-Triggered Parallax Intro Frames (Veronique-et-Cie Style) */}
      <ParallaxIntroSection />

      {/* Scroll-Triggered Zoom Product Showcase (Veronique-et-Cie Style) */}
      <ScrollZoomShowcase />

      {/* Sticky Split-Reveal Product Chapters (Veronique-et-Cie Style) */}
      <StickyChaptersShowcase />

      {/* 5. Our Collections (Center-Focused Peek Carousel on White Band) */}
      <CollectionsPeekCarousel collections={collections} />

      {/* 6. Our Most Loved Designs (Interactive Pill Tabs + Carousel on Cream Band) */}
      <MostLovedTabbedCarousel
        products={allProductsCombined}
        categories={categories}
      />

      {/* 7. Deal of the Day */}
      <DealCountdown deals={dealsData} />

      {/* 8. Svarna Reels & Lookbook */}
      <div id="reels" className="bg-white py-10">
        <ReelsCarousel reels={reels} />
      </div>

      {/* 9–12. Sticky Section-Over-Section Curtain Stack */}
      <div className="relative">
        <div className="lg:sticky lg:top-0 z-10">
          <PromisesStrip />
        </div>

        <div className="relative lg:sticky lg:top-0 z-20 rounded-t-3xl overflow-hidden shadow-[0_-18px_45px_rgba(0,0,0,0.08)]">
          <OccasionsSection />
        </div>

        <div className="relative lg:sticky lg:top-0 z-30 rounded-t-3xl overflow-hidden shadow-[0_-18px_45px_rgba(0,0,0,0.08)]">
          <TestimonialsAndTrust />
        </div>

        <div className="relative z-40 rounded-t-3xl overflow-hidden shadow-[0_-18px_45px_rgba(0,0,0,0.1)] bg-white">
          <HelpAndExploreSection categories={categories} />
        </div>
      </div>
    </div>
  );
}
