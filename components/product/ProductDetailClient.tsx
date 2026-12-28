"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Zap,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  Gift,
  Sparkles,
  Ruler,
  CheckCircle2,
  Camera,
} from "lucide-react";
import { ProductDTO } from "@/types/store";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";
import ProductGallery from "@/components/product/ProductGallery";
import ProductCard from "@/components/product/ProductCard";
import RingSizeGuideModal from "@/components/product/RingSizeGuideModal";
import EarringTryOnModal from "@/components/product/EarringTryOnModal";

interface ReviewItem {
  _id: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

const RECENT_KEY = "svarna_recently_viewed";

export default function ProductDetailClient({
  product,
  completeTheLook,
  relatedProducts,
}: {
  product: ProductDTO;
  completeTheLook: ProductDTO[];
  relatedProducts: ProductDTO[];
}) {
  const router = useRouter();
  const { user, addToCart, wishlistIds, toggleWishlist, notify } = useStore();
  const isWishlisted = wishlistIds.includes(product._id);

  const availableSizes = Array.from(
    new Set([
      ...(product.sizes || []),
      ...((product.variants || []).map((v) => v.size).filter(Boolean) as string[]),
    ])
  );
  const availableColors =
    product.colorImages && product.colorImages.length > 0
      ? product.colorImages.map((c) => c.color)
      : Array.from(
          new Set([
            product.color || "Gold",
            ...((product.variants || [])
              .map((v) => v.color)
              .filter(Boolean) as string[]),
          ])
        );

  const [selectedSize, setSelectedSize] = useState(
    availableSizes[0] || "Free Size"
  );
  const [selectedColor, setSelectedColor] = useState(
    availableColors[0] || "Gold"
  );
  const [quantity, setQuantity] = useState(1);

  const activeVariant = (product.variants || []).find(
    (v) =>
      (!v.size || v.size === selectedSize) &&
      (!v.color || v.color === selectedColor)
  );
  const variantPriceDelta = activeVariant?.priceDelta || 0;
  const availableStock = activeVariant ? activeVariant.stock : product.stock;

  // Customization
  const [engravingText, setEngravingText] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [ringSize, setRingSize] = useState(
    product.customization?.ringSizes?.[0] || ""
  );
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Pincode check
  const [pincode, setPincode] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState<string | null>(null);

  // Reviews
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Recently viewed
  const [recentlyViewed, setRecentlyViewed] = useState<ProductDTO[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(RECENT_KEY);
        const list: ProductDTO[] = raw ? JSON.parse(raw) : [];
        setRecentlyViewed(list.filter((p) => p._id !== product._id).slice(0, 4));
        const updated = [
          product,
          ...list.filter((p) => p._id !== product._id),
        ].slice(0, 8);
        localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      } catch {
        // ignore localStorage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [product]);

  useEffect(() => {
    fetch(`/api/reviews?productId=${product._id}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setReviews(json.data?.reviews || []);
      })
      .catch(() => {});
  }, [product._id]);

  const isRingCategory = product.categorySlug === "rings";
  const isEarringCategory = product.categorySlug === "earrings";
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const showRingPersonalization = false;

  const engravingFee =
    showRingPersonalization && engravingText.trim()
      ? product.customization?.engravingFee || 199
      : 0;
  const giftWrapFee =
    showRingPersonalization && giftWrap && product.customization?.allowGiftWrap
      ? product.customization.giftWrapFee || 99
      : 0;
  const customizationFee = engravingFee + giftWrapFee;
  const baseEffectivePrice = Math.max(
    1,
    product.effectivePrice + variantPriceDelta
  );
  const unitFinalPrice = baseEffectivePrice + customizationFee;

  const handleAdd = async (goCheckout = false) => {
    await addToCart(
      {
        productId: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images?.[0] || "/images/placeholder.jpg",
        price: baseEffectivePrice,
        mrp: product.mrp,
        stock: availableStock,
        quantity,
        selectedSize,
        selectedColor,
        customizationFee,
        customization: {
          engravingText: engravingText.trim() || undefined,
          giftWrap,
          ringSize: product.customization?.allowRingSize ? ringSize : undefined,
        },
      },
      !goCheckout
    );
    if (goCheckout) {
      router.push("/checkout");
    }
  };

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPincodeMsg("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    const metroPrefix = ["1", "2", "4", "5", "6"].includes(pincode.trim()[0]);
    setPincodeMsg(
      metroPrefix
        ? `Estimated delivery to ${pincode}: 2–4 business days (Free above ₹999).`
        : `Estimated delivery to ${pincode}: 4–6 business days.`
    );
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify("Please sign in to submit a review", "info");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product._id,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Could not submit review", "error");
      } else {
        setReviews((prev) => [json.data.review, ...prev]);
        setReviewTitle("");
        setReviewComment("");
        notify("Review published!");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] py-8 md:py-12 space-y-16 pb-24 md:pb-12">
      {/* Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        <ProductGallery
          images={
            product.colorImages?.find((c) => c.color === selectedColor)?.images
              ?.length
              ? product.colorImages.find((c) => c.color === selectedColor)!
                  .images
              : product.images
          }
          name={product.name}
          videoUrl={product.videoUrl}
          engravingText={showRingPersonalization ? engravingText : ""}
        />

        <div className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
              {product.categoryName || product.categorySlug} · {product.material}
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary mt-1">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 mt-3">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blush text-xs font-semibold text-primary">
                <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-muted font-normal">
                  ({product.reviewCount} reviews)
                </span>
              </div>
              <span
                className={`text-xs font-semibold ${
                  availableStock > 0 ? "text-emerald-700" : "text-sale"
                }`}
              >
                {availableStock > 5
                  ? "In Stock"
                  : availableStock > 0
                    ? `Only ${availableStock} left!`
                    : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="p-4 rounded-2xl bg-white border border-accent/30 flex items-baseline justify-between flex-wrap gap-3">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">
                {formatPrice(unitFinalPrice)}
              </span>
              {product.mrp > product.effectivePrice && (
                <span className="text-base text-muted line-through">
                  {formatPrice(product.mrp)}
                </span>
              )}
              {product.discountPercent > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-sale text-white text-xs font-semibold">
                  {product.discountPercent}% OFF
                </span>
              )}
            </div>
            <span className="text-xs text-muted">Inclusive of all taxes</span>
          </div>

          <p className="text-sm text-ink/85 leading-relaxed">
            {product.description}
          </p>

          {/* Variants */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {availableSizes.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Size
                    </span>
                    {(product.categorySlug === "rings" ||
                      product.customization?.allowRingSize) && (
                      <button
                        type="button"
                        onClick={() => setSizeGuideOpen(true)}
                        className="text-xs text-primary font-semibold inline-flex items-center gap-1 hover:underline"
                      >
                        <Ruler className="w-3.5 h-3.5" /> Ring Size Guide
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSize(s)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          selectedSize === s
                            ? "bg-primary text-cream border-primary shadow-sm"
                            : "bg-white border-accent/35 hover:border-primary"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {availableColors.length > 1 && (
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                    Finish / Color
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    {availableColors.map((c) => {
                    const metallicMap: Record<string, string> = {
                      "Rose Gold":
                        "conic-gradient(from 135deg, #f7d6c6, #c9856b, #fce5d8, #b06c53, #f7d6c6)",
                      Silver:
                        "conic-gradient(from 135deg, #f3f4f6, #9ca3af, #ffffff, #6b7280, #f3f4f6)",
                      Gold:
                        "conic-gradient(from 135deg, #f5e6b3, #c8a24b, #f7e9bc, #b38728, #f5e6b3)",
                    };
                    const active = selectedColor === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        title={c}
                        aria-label={`Select ${c} color`}
                        className={`w-7 h-7 rounded-full transition-all ${
                          active
                            ? "ring-[1.5px] ring-offset-2 ring-black scale-105"
                            : "hover:scale-105"
                        }`}
                        style={{
                          background: metallicMap[c] || metallicMap.Gold,
                        }}
                      />
                    );
                  })}
                  </div>
                </div>
              )}
            </div>

            <div className="text-xs text-muted flex flex-wrap items-center gap-2">
              <span>
                Selected:{" "}
                <strong className="text-primary">
                  {selectedSize} · {selectedColor}
                </strong>
              </span>
              {variantPriceDelta !== 0 && (
                <span className="px-2 py-0.5 rounded-full bg-blush text-primary font-semibold">
                  {variantPriceDelta > 0
                    ? `+${formatPrice(variantPriceDelta)}`
                    : formatPrice(variantPriceDelta)}{" "}
                  variant
                </span>
              )}
              {activeVariant?.sku && (
                <span className="text-[11px] text-muted">
                  SKU: {activeVariant.sku}
                </span>
              )}
            </div>
          </div>

          {/* Jewellery Customization — Rings with Inner-Band Engraving Only */}
          {showRingPersonalization && (
            <div className="p-4 rounded-2xl bg-blush/55 border border-accent/30 space-y-4">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Sparkles className="w-4 h-4 text-accent" />
                <span>Personalize Your Ring</span>
              </div>

              {product.customization?.allowEngraving && (
                <div className="space-y-2.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="engraving" className="font-medium text-ink">
                      Custom Engraving (Name / Initials)
                    </label>
                    <span className="text-primary font-semibold">
                      +{formatPrice(product.customization.engravingFee || 199)}
                    </span>
                  </div>
                  <input
                    id="engraving"
                    type="text"
                    maxLength={product.customization.engravingMaxChars || 16}
                    value={engravingText}
                    onChange={(e) => setEngravingText(e.target.value)}
                    placeholder="e.g. A & R or Svarna"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-accent/40 text-sm focus:outline-none focus:border-primary"
                  />

                  {engravingText.trim() && (
                    <p className="text-[11px] text-accent font-medium">
                      Live engraving &ldquo;{engravingText.trim()}&rdquo; previewed directly on the ring image.
                    </p>
                  )}
                </div>
              )}

              {product.customization?.allowRingSize && (
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Custom Ring Size
                  </label>
                  <select
                    value={ringSize}
                    onChange={(e) => setRingSize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-accent/40 text-sm"
                  >
                    {(product.customization.ringSizes || ["6", "7", "8", "9", "10"]).map(
                      (rs) => (
                        <option key={rs} value={rs}>
                          Indian Size {rs}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

              {product.customization?.allowGiftWrap && (
                <label className="flex items-center justify-between cursor-pointer pt-1">
                  <span className="flex items-center gap-2 text-sm font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="accent-primary w-4 h-4"
                    />
                    <Gift className="w-4 h-4 text-accent" />
                    <span>Add Svarna Signature Gift Box &amp; Note</span>
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    +{formatPrice(product.customization.giftWrapFee || 99)}
                  </span>
                </label>
              )}
            </div>
          )}

          {/* Virtual Earring Try-On (Tanishq-style Model + Live Camera) */}
          {isEarringCategory && (
            <button
              type="button"
              onClick={() => setTryOnOpen(true)}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-cream-band border border-accent text-[#1a1a1a] text-sm font-semibold hover:bg-blush transition inline-flex items-center justify-center gap-2 shadow-sm"
            >
              <Camera className="w-4 h-4 text-accent" />
              <span>Try It On (Model &amp; Live Camera)</span>
            </button>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-accent/40 rounded-full bg-white px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2.5 text-lg font-medium hover:text-primary"
              >
                -
              </button>
              <span className="px-3 text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock || 10, q + 1))
                }
                className="px-3 py-2.5 text-lg font-medium hover:text-primary"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={availableStock <= 0}
              onClick={() => handleAdd(false)}
              className="flex-1 min-w-[160px] py-3.5 px-6 rounded-full bg-primary text-cream font-semibold text-sm hover:bg-primary-dark disabled:opacity-50 transition inline-flex items-center justify-center gap-2 shadow-md"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Bag
            </button>

            <button
              type="button"
              disabled={availableStock <= 0}
              onClick={() => handleAdd(true)}
              className="flex-1 min-w-[150px] py-3.5 px-6 rounded-full bg-accent text-primary font-bold text-sm hover:bg-accent-light disabled:opacity-50 transition inline-flex items-center justify-center gap-2 shadow-md"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              aria-label="Toggle wishlist"
              className="p-3.5 rounded-full border border-accent/40 bg-white hover:bg-blush transition"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted ? "fill-sale text-sale" : "text-primary"
                }`}
              />
            </button>
          </div>

          {/* Delivery Pincode Check */}
          <form onSubmit={checkPincode} className="pt-2 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Check Delivery Availability
            </p>
            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-accent/35 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl border border-primary text-primary text-xs font-semibold hover:bg-blush transition"
              >
                Check
              </button>
            </div>
            {pincodeMsg && (
              <p className="text-xs text-primary font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                {pincodeMsg}
              </p>
            )}
          </form>

          {/* Trust Highlights */}
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-accent/20 text-xs text-center">
            <div className="p-3 rounded-xl bg-white border border-accent/20 flex flex-col items-center gap-1.5">
              <Truck className="w-4 h-4 text-accent" />
              <span className="font-medium">Free Shipping ₹999+</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-accent/20 flex flex-col items-center gap-1.5">
              <RotateCcw className="w-4 h-4 text-accent" />
              <span className="font-medium">7-Day Easy Returns</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-accent/20 flex flex-col items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-accent" />
              <span className="font-medium">Quality Certified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Complete the Look */}
      {completeTheLook.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-accent/25 pb-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                Curated Pairing
              </p>
              <h2 className="font-heading text-3xl font-bold text-primary">
                Complete the Look
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {completeTheLook.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-heading text-3xl font-bold text-primary border-b border-accent/25 pb-3">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-heading text-2xl font-bold text-primary border-b border-accent/25 pb-3">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {recentlyViewed.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4 border-t border-accent/25">
        <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-accent/25 h-fit space-y-4">
          <h3 className="font-heading text-2xl font-bold text-primary">
            Write a Review
          </h3>
          <form onSubmit={submitReview} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                Rating
              </label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? "fill-accent text-accent"
                          : "text-muted/40"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-accent/35 text-sm"
            />
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share how you styled this piece..."
              className="w-full px-3.5 py-2 rounded-xl border border-accent/35 text-sm"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-heading text-2xl font-bold text-primary">
            Customer Stories ({reviews.length})
          </h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted bg-white p-6 rounded-2xl border border-accent/20">
              Be the first to review {product.name}.
            </p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-white p-5 rounded-2xl border border-accent/20 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-ink">
                      {rev.userName}
                    </span>
                    {rev.verifiedPurchase && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                        Verified Buyer
                      </span>
                    )}
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-accent text-accent"
                      />
                    ))}
                  </div>
                </div>
                {rev.title && (
                  <p className="font-semibold text-sm text-primary">
                    {rev.title}
                  </p>
                )}
                <p className="text-sm text-ink/80">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Sticky Mobile Add to Cart */}
      <div className="md:hidden fixed bottom-14 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-accent/30 px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <p className="text-xs text-muted line-clamp-1">{product.name}</p>
          <p className="text-base font-bold text-primary">
            {formatPrice(unitFinalPrice)}
          </p>
        </div>
        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={() => handleAdd(false)}
          className="px-5 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold"
        >
          Add to Bag
        </button>
      </div>

      <RingSizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      {isEarringCategory && (
        <EarringTryOnModal
          open={tryOnOpen}
          onClose={() => setTryOnOpen(false)}
          productName={product.name}
          earringImage={product.images?.[0] || "/images/placeholder.jpg"}
          price={unitFinalPrice}
          onAddToBag={() => handleAdd(false)}
        />
      )}
    </div>
  );
}
