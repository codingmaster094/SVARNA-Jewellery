"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { ProductDTO } from "@/types/store";

export default function WishlistPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          const raw = json.data?.products || [];
          setProducts(
            raw.map((p: ProductDTO) => ({
              ...p,
              effectivePrice: p.price,
              discountPercent:
                p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0,
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="border-b border-accent/25 pb-4">
        <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
          Saved Pieces
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
          My Wishlist
        </h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-white/70 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-accent/25 space-y-3">
          <Heart className="w-8 h-8 text-accent mx-auto" />
          <p className="font-heading text-2xl font-bold text-primary">
            Your wishlist is empty
          </p>
          <Link
            href="/shop"
            className="inline-block px-6 py-2.5 rounded-full bg-primary text-cream text-sm font-semibold"
          >
            Explore Jewellery
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
