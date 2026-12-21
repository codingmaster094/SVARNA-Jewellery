"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag } from "lucide-react";
import { ProductDTO } from "@/types/store";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const { wishlistIds, toggleWishlist, addToCart } = useStore();
  const isWishlisted = wishlistIds.includes(product._id);

  const promoLabel = product.activeOffer?.badgeText
    ? product.activeOffer.badgeText
    : product.discountPercent > 0
      ? `Flat ${product.discountPercent}% Off`
      : product.isBestSeller
        ? "Most Loved Design"
        : product.isNewArrival
          ? "New Introduction"
          : `${product.material} Finish`;

  return (
    <div className="group flex flex-col">
      {/* ORRA-style soft gray/off-white compact square tile */}
      <div className="relative aspect-square bg-tile rounded-[10px] overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <Image
            src={product.images?.[0] || "/images/placeholder.jpg"}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Top-left subtle stock/new pill */}
        {product.stock > 0 && product.stock <= 4 && (
          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-medium tracking-wide">
            Only {product.stock} left
          </span>
        )}

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm transition"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? "fill-[#c2185b] text-[#c2185b]" : "text-[#444444]"
            }`}
          />
        </button>

        {/* Subtle Hover Quick Add (desktop) */}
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
            className="absolute bottom-2.5 inset-x-2.5 py-2 rounded-[6px] bg-black/85 text-white text-[11px] font-semibold tracking-wider uppercase opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden md:flex items-center justify-center gap-1.5 hover:bg-black shadow"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Quick Add
          </button>
        ) : (
          <div className="absolute bottom-2.5 inset-x-2.5 py-1.5 rounded-[6px] bg-black/75 text-white text-[11px] font-medium text-center">
            Out of Stock
          </div>
        )}
      </div>

      {/* ORRA-style left-aligned minimal details */}
      <div className="pt-2.5 space-y-0.5">
        <div className="flex items-baseline gap-2">
          <span className="text-sm sm:text-[15px] font-bold text-[#1a1a1a]">
            {formatPrice(product.effectivePrice)}
          </span>
          {product.mrp > product.effectivePrice && (
            <span className="text-xs text-[#888888] line-through">
              {formatPrice(product.mrp)}
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="block text-[13px] font-normal text-[#333333] hover:text-black transition truncate"
        >
          {product.name}
        </Link>

        <p className="text-[11px] font-medium text-sale truncate">
          {promoLabel}
        </p>
      </div>
    </div>
  );
}
