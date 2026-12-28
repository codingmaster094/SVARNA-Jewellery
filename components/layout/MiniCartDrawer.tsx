"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

export default function MiniCartDrawer() {
  const {
    cartItems,
    cartSubtotal,
    miniCartOpen,
    setMiniCartOpen,
    updateCartQty,
    removeCartItem,
  } = useStore();

  const activeItems = cartItems.filter((i) => !i.savedForLater);
  const freeThreshold = Number(
    process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || 999
  );
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);

  return (
    <AnimatePresence>
      {miniCartOpen && (
        <div className="fixed inset-0 z-[120] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMiniCartOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative w-full max-w-md bg-cream h-full shadow-2xl flex flex-col border-l border-accent/30"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-white border-b border-accent/25 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className="font-heading text-xl font-bold text-primary">
                  Your Jewellery Bag ({activeItems.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMiniCartOpen(false)}
                aria-label="Close bag"
                className="p-1.5 rounded-full hover:bg-blush transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free shipping bar */}
            <div className="px-6 py-2.5 bg-blush/70 text-xs text-primary font-medium border-b border-accent/20">
              {remainingForFree === 0
                ? "✨ Congratulations! You unlocked FREE shipping."
                : `Add ${formatPrice(remainingForFree)} more to unlock FREE shipping.`}
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {activeItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-blush flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-primary" />
                  </div>
                  <p className="font-heading text-xl font-semibold text-primary">
                    Your bag is empty
                  </p>
                  <p className="text-sm text-muted mt-1 mb-6">
                    Explore handcrafted necklaces, jhumkas, and bridal sets.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setMiniCartOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-primary text-cream text-sm font-medium hover:bg-primary-dark transition"
                  >
                    Explore Jewellery
                  </Link>
                </div>
              ) : (
                activeItems.map((item, idx) => (
                  <div
                    key={item._id || `${item.productId}-${idx}`}
                    className="bg-white rounded-2xl p-3.5 border border-accent/25 flex gap-3.5"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setMiniCartOpen(false)}
                      className="relative w-20 h-20 rounded-xl overflow-hidden bg-blush shrink-0"
                    >
                      <Image
                        src={item.image || "/images/placeholder.jpg"}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setMiniCartOpen(false)}
                          className="text-sm font-semibold text-ink hover:text-primary truncate"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCartItem(idx, item._id)}
                          aria-label="Remove item"
                          className="text-muted hover:text-sale transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-xs text-muted mt-0.5 space-x-2">
                        {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                        {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                      </div>

                      {item.customization?.engravingText && (
                        <p className="text-[11px] text-primary mt-0.5">
                          Engraving: &ldquo;{item.customization.engravingText}&rdquo;
                        </p>
                      )}
                      {item.customization?.giftWrap && (
                        <p className="text-[11px] text-accent font-medium">
                          + Luxury Gift Wrap
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center border border-accent/35 rounded-full bg-cream">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(idx, item._id, item.quantity - 1)
                            }
                            className="p-1.5 hover:text-primary"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(idx, item._id, item.quantity + 1)
                            }
                            className="p-1.5 hover:text-primary"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <p className="text-sm font-semibold text-primary">
                          {formatPrice(
                            (item.price + (item.customizationFee || 0)) *
                              item.quantity
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {activeItems.length > 0 && (
              <div className="p-5 bg-white border-t border-accent/25 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Subtotal</span>
                  <span className="text-lg font-bold text-primary">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={() => setMiniCartOpen(false)}
                    className="py-3 rounded-xl border border-primary text-primary text-center text-sm font-semibold hover:bg-blush transition"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setMiniCartOpen(false)}
                    className="py-3 rounded-xl bg-primary text-cream text-center text-sm font-semibold hover:bg-primary-dark transition inline-flex items-center justify-center gap-1.5"
                  >
                    Checkout <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
