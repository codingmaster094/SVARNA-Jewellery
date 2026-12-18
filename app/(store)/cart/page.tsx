"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Minus,
  Plus,
  Trash2,
  Bookmark,
  Tag,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const {
    cartItems,
    cartSubtotal,
    updateCartQty,
    removeCartItem,
    toggleSaveForLater,
    notify,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [applying, setApplying] = useState(false);

  const activeItems = cartItems.filter((i) => !i.savedForLater);
  const savedItems = cartItems.filter((i) => i.savedForLater);

  const freeThreshold = Number(
    process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || 999
  );
  const standardFee = Number(
    process.env.NEXT_PUBLIC_STANDARD_SHIPPING_FEE || 79
  );

  const couponDiscount = appliedCoupon
    ? Math.min(appliedCoupon.discount, cartSubtotal)
    : 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - couponDiscount);
  const shipping =
    activeItems.length === 0
      ? 0
      : discountedSubtotal >= freeThreshold
        ? 0
        : standardFee;
  const tax = Math.round(discountedSubtotal * 0.03);
  const total = discountedSubtotal + shipping + tax;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotal: cartSubtotal,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Invalid coupon", "error");
        return;
      }
      setAppliedCoupon({
        code: json.data.code,
        discount: json.data.discount,
      });
      if (typeof window !== "undefined") {
        sessionStorage.setItem("svarna_coupon", json.data.code);
      }
      notify(json.data.message || "Coupon applied!");
    } finally {
      setApplying(false);
    }
  };

  const clearCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("svarna_coupon");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12">
      {/* Stepper */}
      <div className="flex items-center justify-center gap-3 text-xs font-semibold">
        <span className="px-3 py-1 rounded-full bg-primary text-cream">
          1. Bag
        </span>
        <span className="h-px w-8 bg-accent/40" />
        <span className="text-muted">2. Address &amp; Payment</span>
        <span className="h-px w-8 bg-accent/40" />
        <span className="text-muted">3. Confirmed</span>
      </div>

      <div className="border-b border-accent/25 pb-4">
        <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
          Your Selections
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
          Shopping Bag ({activeItems.length})
        </h1>
      </div>

      {activeItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-accent/25 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-blush flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-primary">
            Your bag is currently empty
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Discover handcrafted necklaces, jhumkas, rings, and bridal ensembles
            crafted to tell your story.
          </p>
          <Link
            href="/shop"
            className="inline-block px-8 py-3 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, idx) => {
              if (item.savedForLater) return null;
              return (
                <div
                  key={item._id || `${item.productId}-${idx}`}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-accent/25 flex gap-4 sm:gap-5"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative w-24 h-28 rounded-xl overflow-hidden bg-blush shrink-0"
                  >
                    <Image
                      src={item.image || "/images/placeholder.jpg"}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          className="font-heading text-xl font-bold text-primary hover:underline truncate"
                        >
                          {item.name}
                        </Link>
                        <p className="font-bold text-primary text-base shrink-0">
                          {formatPrice(
                            (item.price + (item.customizationFee || 0)) *
                              item.quantity
                          )}
                        </p>
                      </div>

                      <p className="text-xs text-muted mt-0.5">
                        {item.selectedSize && `Size: ${item.selectedSize}`}
                        {item.selectedColor && ` · Color: ${item.selectedColor}`}
                      </p>

                      {item.customization?.engravingText && (
                        <p className="text-xs text-primary mt-1">
                          Engraving: &ldquo;{item.customization.engravingText}&rdquo;
                        </p>
                      )}
                      {item.customization?.giftWrap && (
                        <p className="text-xs text-accent font-medium">
                          + Signature Gift Wrap
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-accent/15">
                      <div className="inline-flex items-center border border-accent/35 rounded-full bg-cream">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(idx, item._id, item.quantity - 1)
                          }
                          className="p-2 hover:text-primary"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(idx, item._id, item.quantity + 1)
                          }
                          className="p-2 hover:text-primary"
                          aria-label="Increase"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => toggleSaveForLater(idx, item._id)}
                          className="inline-flex items-center gap-1 text-muted hover:text-primary"
                        >
                          <Bookmark className="w-3.5 h-3.5" /> Save for later
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCartItem(idx, item._id)}
                          className="inline-flex items-center gap-1 text-muted hover:text-sale"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 border border-accent/35 luxury-shadow space-y-5 sticky top-28">
              <h2 className="font-heading text-2xl font-bold text-primary">
                Order Summary
              </h2>

              {/* Coupon */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-accent" /> Apply Coupon
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="WELCOME10"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-accent/40 text-sm uppercase"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-4 py-2 rounded-xl bg-primary text-cream text-xs font-semibold hover:bg-primary-dark transition"
                  >
                    {applying ? "..." : "Apply"}
                  </button>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                    <span>
                      <strong>{appliedCoupon.code}</strong> (-
                      {formatPrice(couponDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={clearCoupon}
                      className="underline font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <div className="space-y-2.5 text-sm border-t border-accent/20 pt-4">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-semibold">{formatPrice(cartSubtotal)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Shipping</span>
                  <span className="font-semibold">
                    {shipping === 0 ? "FREE" : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Estimated GST (3%)</span>
                  <span className="font-semibold">{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-primary border-t border-accent/20 pt-3">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <Link
                href={
                  appliedCoupon
                    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                    : "/checkout"
                }
                className="w-full py-3.5 rounded-full bg-primary text-cream font-semibold text-sm hover:bg-primary-dark transition flex items-center justify-center gap-2 shadow-md"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Saved for later */}
      {savedItems.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-accent/25">
          <h2 className="font-heading text-2xl font-bold text-primary">
            Saved for Later ({savedItems.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cartItems.map((item, idx) => {
              if (!item.savedForLater) return null;
              return (
                <div
                  key={item._id || `${item.productId}-saved-${idx}`}
                  className="bg-white rounded-2xl p-4 border border-accent/25 flex gap-3.5 items-center"
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-blush shrink-0">
                    <Image
                      src={item.image || "/images/placeholder.jpg"}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{item.name}</p>
                    <p className="text-xs font-bold text-primary">
                      {formatPrice(item.price)}
                    </p>
                    <div className="flex gap-3 mt-1.5 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSaveForLater(idx, item._id)}
                        className="text-primary underline"
                      >
                        Move to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCartItem(idx, item._id)}
                        className="text-sale"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
