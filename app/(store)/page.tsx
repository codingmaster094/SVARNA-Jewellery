import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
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
  LatestIntroductionsSplit,
  CollectionsPeekCarousel,
  MostLovedTabbedCarousel,
  PromisesStrip,
  OccasionsSection,
  HelpAndExploreSection,
} from "@/components/home/OrraSections";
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

  const topTwoCategories = categories.slice(0, 2);
  const nextFourCategories = categories.slice(2, 6);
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
      {categories.length > 0 && (
        <section className="md:hidden bg-white py-3 border-b border-[#f0ece4]">
          <div className="flex gap-3 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/category/${cat.slug}`}
                className="flex flex-col items-center gap-1.5 shrink-0 w-18"
              >
                <div className="relative w-18 h-22 rounded-xl overflow-hidden bg-tile border border-[#ece6dc]">
                  <Image
                    src={cat.image || "/images/placeholder.jpg"}
                    alt={cat.name}
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </div>
                <span className="text-[11px] font-medium text-[#1a1a1a] text-center truncate w-full">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 1. Hero Banner Carousel */}
      <HeroSlider banners={banners} />

      {/* 2. Most-Loved Designs Top Strip (Warm Cream Band) */}
      <ProductCarouselRow
        title="Most-Loved Designs"
        products={bestSellers}
        bandClass="bg-cream-band"
        underline
      />

      {/* 3. Shop By Categories — ORRA Asymmetric 2+4 Bento Grid (White Band) */}
      {categories.length > 0 && (
        <section className="bg-white py-12 sm:py-16">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
                Shop By Categories
              </h2>
              <p className="text-xs sm:text-sm text-muted">
                Find your perfect sparkle across every signature category.
              </p>
            </div>

            <div className="space-y-4 sm:space-y-5">
              {/* Row 1: 2 Wide Landscape Cards */}
              {topTwoCategories.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {topTwoCategories.map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/category/${cat.slug}`}
                      className="group relative aspect-[16/9] sm:aspect-[16/8.5] rounded-xl overflow-hidden bg-tile shadow-sm"
                    >
                      <Image
                        src={cat.image || "/images/placeholder.jpg"}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                      <div className="absolute bottom-5 left-5 sm:bottom-6 sm:left-6 text-white space-y-1">
                        <h3 className="font-heading text-xl sm:text-2xl font-bold">
                          {cat.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-widest font-semibold text-white/90 group-hover:text-accent transition">
                          Explore <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Row 2: 4 Smaller Cards */}
              {nextFourCategories.length > 0 && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {nextFourCategories.map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/category/${cat.slug}`}
                      className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-tile shadow-sm"
                    >
                      <Image
                        src={cat.image || "/images/placeholder.jpg"}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 text-white space-y-0.5">
                        <h3 className="font-heading text-lg sm:text-xl font-bold">
                          {cat.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold text-white/90 group-hover:text-accent transition">
                          Explore <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4. Latest Introductions (2-Column Split on Warm Cream Band) */}
      <LatestIntroductionsSplit products={newArrivals} />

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

      {/* 9. Svarna Promises — 6 Circular Gold-Bordered Badges */}
      <PromisesStrip />

      {/* 10. Extraordinary Gifts for Every Occasion */}
      <OccasionsSection />

      {/* 11. Hear From Our Customers */}
      <TestimonialsAndTrust />

      {/* 12. Help CTA Cards + Explore More Timeless Designs (6-col Gold Pills) */}
      <HelpAndExploreSection categories={categories} />
    </div>
  );
}
