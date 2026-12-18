"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { ProductDTO } from "@/types/store";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const { wishlistIds, toggleWishlist, addToCart } = useStore();
  const isWishlisted = wishlistIds.includes(product._id);

  const badge = product.activeOffer?.badgeText
    ? product.activeOffer.badgeText
    : product.discountPercent > 0
      ? `${product.discountPercent}% OFF`
      : null;

  const secondaryBadge =
    product.stock > 0 && product.stock <= 4
      ? "Only few left"
      : product.isLimitedTime
        ? "Limited Time"
        : product.isBestSeller
          ? "Best Seller"
          : product.isNewArrival
            ? "New"
            : null;

  return (
    <div className="group bg-white rounded-2xl border border-accent/25 overflow-hidden shadow-sm hover:shadow-2xl hover:border-accent/70 hover:-translate-y-0.5 transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative aspect-[4/5] bg-blush/40 overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <Image
            src={product.images?.[0] || "/images/placeholder.jpg"}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {badge && (
            <span className="px-2.5 py-0.5 rounded-full bg-sale text-white text-[11px] font-semibold tracking-wide shadow">
              {badge}
            </span>
          )}
          {secondaryBadge && (
            <span className="px-2.5 py-0.5 rounded-full bg-primary/90 text-cream text-[10px] font-medium tracking-wide">
              {secondaryBadge}
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm text-primary hover:bg-white shadow-sm transition"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? "fill-sale text-sale" : "text-primary"
            }`}
          />
        </button>

        {/* Quick Add */}
        {product.stock > 0 ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart({
                productId: product._id,
                name: product.name,
                slug: product.slug,
                image: product.images?.[0] || "/images/placeholder.jpg",
                price: product.effectivePrice,
                mrp: product.mrp,
                stock: product.stock,
                quantity: 1,
                selectedSize: product.sizes?.[0] || "Free Size",
                selectedColor: product.color || "Gold",
              });
            }}
            className="absolute bottom-3 inset-x-3 py-2.5 rounded-xl bg-primary/95 text-cream text-xs font-semibold tracking-wide opacity-100 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center gap-1.5 hover:bg-primary-dark shadow-lg"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Quick Add to Bag
          </button>
        ) : (
          <div className="absolute bottom-3 inset-x-3 py-2 rounded-xl bg-ink/80 text-white text-xs font-semibold text-center">
            Out of Stock
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted font-medium">
            {product.material} · {product.occasion}
          </p>
          <Link
            href={`/product/${product.slug}`}
            className="font-heading text-lg font-semibold text-ink hover:text-primary transition line-clamp-1 mt-0.5"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-primary">
              {formatPrice(product.effectivePrice)}
            </span>
            {product.mrp > product.effectivePrice && (
              <span className="text-xs text-muted line-through">
                {formatPrice(product.mrp)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-ink font-medium">
            <Star className="w-3.5 h-3.5 fill-accent text-accent" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
