"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { ProductDTO } from "@/types/store";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

export default function ProductCard({
  product,
  activeColor,
}: {
  product: ProductDTO;
  activeColor?: string;
}) {
  const { wishlistIds, toggleWishlist, addToCart } = useStore();
  const isWishlisted = wishlistIds.includes(product._id);
  const [selectedColor, setSelectedColor] = useState<string>(
    activeColor || product.colorImages?.[0]?.color || product.color || "Gold"
  );

  const rawImage =
    product.colorImages?.find((c) => c.color === selectedColor)?.images?.[0] ||
    product.images?.[0] ||
    "/images/placeholder.jpg";

  const displayedImage = rawImage
    .replace(/^\/images\/products\//, "/images/all/")
    .replace(/^\/images\/earrings\//, "/images/stude/");

  const colorSwatchMap: Record<string, string> = {
    "Rose Gold":
      "conic-gradient(from 135deg, #f7d6c6, #c9856b, #fce5d8, #b06c53, #f7d6c6)",
    Silver:
      "conic-gradient(from 135deg, #f3f4f6, #9ca3af, #ffffff, #6b7280, #f3f4f6)",
    Gold:
      "conic-gradient(from 135deg, #f5e6b3, #c8a24b, #f7e9bc, #b38728, #f5e6b3)",
  };

  const promoLabel = product.activeOffer?.badgeText || "";

  return (
    <div className="group flex flex-col">
      {/* Luxury jewellery card image tile */}
      <div className="relative aspect-[4/5] bg-[#f8f7f5] border border-black/5 rounded-xl overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <Image
            src={displayedImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-4 mix-blend-multiply group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Top-left Flat % Off & stock badges */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col items-start gap-1.5">
          {product.discountPercent > 0 && (
            <span className="px-2.5 py-1 rounded bg-gradient-to-r from-[#f5e3b8] via-[#d4af37] to-[#b8892a] text-[#1a1a1a] border border-[#b8892a]/40 text-[11px] font-bold tracking-wide uppercase shadow-sm">
              Flat {product.discountPercent}% Off
            </span>
          )}
          {product.stock > 0 && product.stock <= 4 && (
            <span className="px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-medium tracking-wide">
              Only {product.stock} left
            </span>
          )}
        </div>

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
                image: displayedImage,
                price: product.effectivePrice,
                mrp: product.mrp,
                stock: product.stock,
                quantity: 1,
                selectedSize: product.sizes?.[0] || "Free Size",
                selectedColor,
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
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-[15px] font-bold text-[#1a1a1a]">
              {formatPrice(product.effectivePrice)}
            </span>
            {product.mrp > product.effectivePrice && (
              <span className="text-xs text-[#595959] line-through">
                {formatPrice(product.mrp)}
              </span>
            )}
          </div>
          {product.rating > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#1a1a1a] bg-[#f4efe6] px-1.5 py-0.5 rounded">
              <Star className="w-3 h-3 fill-[#d4af37] text-[#d4af37]" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="block text-[13px] font-normal text-[#333333] hover:text-black transition truncate"
        >
          {product.name}
        </Link>

        {(() => {
          const seenImgs = new Set<string>();
          const validColors = (product.colorImages || []).filter((cv) => {
            const firstImg = cv.images?.[0]?.trim();
            if (!cv.color || !firstImg || seenImgs.has(firstImg)) return false;
            seenImgs.add(firstImg);
            return true;
          });
          if (validColors.length <= 1) return null;
          return (
            <div className="flex items-center gap-2 pt-1.5 px-1">
              {validColors.map((cv) => {
                const active = selectedColor === cv.color;
                return (
                  <button
                    key={cv.color}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColor(cv.color);
                    }}
                    title={cv.color}
                    aria-label={`Select ${cv.color} color`}
                    className={`w-5 h-5 rounded-full transition-all ${
                      active
                        ? "ring-[1.5px] ring-offset-2 ring-black scale-105"
                        : "hover:scale-105"
                    }`}
                    style={{
                      background:
                        colorSwatchMap[cv.color] || colorSwatchMap.Gold,
                    }}
                  />
                );
              })}
            </div>
          );
        })()}

        <p className="text-[11px] font-medium text-sale truncate">
          {promoLabel}
        </p>
      </div>
    </div>
  );
}
