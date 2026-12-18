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
import ProductCard from "@/components/product/ProductCard";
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
      dealDocs,
      reelDocs,
    ] = await Promise.all([
      Banner.find({ isActive: true }).sort({ displayOrder: 1 }).lean(),
      Category.find({ isActive: true }).sort({ displayOrder: 1 }).limit(9).lean(),
      Collection.find({ isActive: true }).sort({ displayOrder: 1 }).limit(5).lean(),
      queryProducts({ sort: "newest", limit: 8 }),
      getBestSellers(8),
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

  return (
    <div className="space-y-16 md:space-y-20 pb-8">
      <HeroSlider banners={banners} />

      {/* Shop by Category */}
      {categories.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] space-y-6">
          <div className="flex items-end justify-between border-b border-accent/25 pb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                Curated Categories
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs sm:text-sm font-semibold text-primary inline-flex items-center gap-1 hover:underline"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/category/${cat.slug}`}
                className="group flex flex-col items-center text-center gap-2"
              >
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-accent/35 bg-white group-hover:border-primary transition shadow-sm">
                  <Image
                    src={cat.image || "/images/placeholder.jpg"}
                    alt={cat.name}
                    fill
                    sizes="140px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-ink group-hover:text-primary transition">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] space-y-6">
          <div className="flex items-end justify-between border-b border-accent/25 pb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                Fresh From the Atelier
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="text-xs sm:text-sm font-semibold text-primary inline-flex items-center gap-1 hover:underline"
            >
              Explore New <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Deal of the Day */}
      <DealCountdown deals={dealsData} />

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] space-y-6">
          <div className="flex items-end justify-between border-b border-accent/25 pb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                Most Loved by Patrons
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?sort=popularity"
              className="text-xs sm:text-sm font-semibold text-primary inline-flex items-center gap-1 hover:underline"
            >
              Shop All Best Sellers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {bestSellers.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Curated Collections */}
      {collections.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] space-y-6">
          <div className="flex items-end justify-between border-b border-accent/25 pb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                Signature Edits
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
                Curated Collections
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-xs sm:text-sm font-semibold text-primary inline-flex items-center gap-1 hover:underline"
            >
              All Collections <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {collections.map((col) => (
              <Link
                key={col._id}
                href={`/collections/${col.slug}`}
                className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-accent/35 shadow-sm"
              >
                <Image
                  src={col.bannerImage || "/images/placeholder.jpg"}
                  alt={col.name}
                  fill
                  sizes="260px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent" />
                <div className="absolute bottom-4 inset-x-4 text-white">
                  <h3 className="font-heading text-2xl font-bold">{col.name}</h3>
                  {col.tagline && (
                    <p className="text-xs text-cream/85 mt-0.5 line-clamp-2">
                      {col.tagline}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Instagram Reels */}
      <ReelsCarousel reels={reels} />

      {/* Testimonials & Trust */}
      <TestimonialsAndTrust />
    </div>
  );
}
