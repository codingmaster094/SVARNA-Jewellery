"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Search,
  CheckCircle2,
  Clock,
  LogIn,
  Package,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useStore } from "@/components/providers/StoreProvider";

const STEPS = [
  "Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

interface TrackedItem {
  name: string;
  slug?: string;
  image?: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  customizationFee?: number;
  customization?: {
    engravingText?: string;
    giftWrap?: boolean;
    ringSize?: string;
  };
}

interface TrackingData {
  orderNumber: string;
  status: string;
  statusHistory: Array<{ status: string; timestamp: string; note?: string }>;
  createdAt: string;
  shippingMethod: string;
  paymentMethod?: string;
  city: string;
  state: string;
  itemsCount: number;
  totalAmount: number;
  items?: TrackedItem[];
}

interface UserOrderSummary {
  _id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{ name: string; quantity: number; image?: string }>;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { user, authLoading } = useStore();
  const [orderNumber, setOrderNumber] = useState(
    searchParams.get("orderNumber") || ""
  );
  const [userOrders, setUserOrders] = useState<UserOrderSummary[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [tracking, setTracking] = useState<TrackingData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchTracking = useCallback(async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(id.trim())}`
      );
      const json = await res.json();
      if (!res.ok) {
        setTracking(null);
        setError(json.error || "Order not found");
      } else {
        setTracking(json.data.tracking);
        setOrderNumber(json.data.tracking.orderNumber);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    const initial = searchParams.get("orderNumber");

    const loadOrders = async () => {
      setOrdersLoading(true);
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        const json = await res.json();
        if (!active) return;
        const list: UserOrderSummary[] = json.success ? json.data.orders || [] : [];
        setUserOrders(list);

        if (initial) {
          fetchTracking(initial);
        } else if (list.length > 0) {
          fetchTracking(list[0].orderNumber);
        }
      } finally {
        if (active) setOrdersLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, [authLoading, user, searchParams, fetchTracking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderNumber);
  };

  const currentIdx = tracking ? STEPS.indexOf(tracking.status) : -1;

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-muted">
        Checking your account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="bg-white rounded-2xl p-8 border border-[#e5dfd5] shadow-sm text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-blush flex items-center justify-center mx-auto text-[#1a1a1a]">
            <LogIn className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
              Sign In Required
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
              Login to Track Your Orders
            </h1>
            <p className="text-sm text-muted">
              Sign in to automatically view all your placed jewellery orders and
              live delivery updates.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/login?redirect=/track-order"
              className="px-7 py-3 rounded-full bg-[#1a1a1a] text-white text-sm font-semibold hover:bg-black transition inline-flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" /> Sign In
            </Link>
            <Link
              href="/register?redirect=/track-order"
              className="px-6 py-3 rounded-full border border-[#1a1a1a] text-[#1a1a1a] text-sm font-semibold hover:bg-cream-band transition"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
          Real-Time Updates
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
          Track Your Jewellery Order
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex gap-2 max-w-lg mx-auto bg-white p-2 rounded-full border border-accent/40 shadow-sm"
      >
        <input
          type="text"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="Enter Order ID (e.g., SV-261218-1234)"
          className="flex-1 px-4 py-2 text-sm bg-transparent focus:outline-none uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-full bg-primary text-cream text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-primary-dark transition"
        >
          <Search className="w-4 h-4" />
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      {/* Auto-loaded Orders for Logged-in User */}
      {ordersLoading ? (
        <div className="text-center text-xs text-muted">
          Loading your recent orders...
        </div>
      ) : userOrders.length > 0 ? (
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-wider font-semibold text-muted">
            Your Placed Orders ({userOrders.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {userOrders.map((ord) => {
              const isSelected = tracking?.orderNumber === ord.orderNumber;
              return (
                <button
                  key={ord._id}
                  type="button"
                  onClick={() => fetchTracking(ord.orderNumber)}
                  className={`text-left p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-cream-band border-accent shadow-sm"
                      : "bg-white border-[#e5dfd5] hover:border-accent/60"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-tile border border-[#e5dfd5] shrink-0">
                      <Image
                        src={ord.items?.[0]?.image || "/images/placeholder.jpg"}
                        alt={ord.items?.[0]?.name || ord.orderNumber}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-bold text-[#1a1a1a] truncate">
                        {ord.orderNumber}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {ord.items?.[0]?.name || "Jewellery Order"}
                        {ord.items.length > 1 ? ` +${ord.items.length - 1} more` : ""}
                      </p>
                      <p className="text-[11px] text-muted">
                        {new Date(ord.createdAt).toLocaleDateString("en-IN")} ·{" "}
                        <strong className="text-[#1a1a1a]">
                          {formatPrice(ord.totalAmount)}
                        </strong>
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blush text-[#1a1a1a] text-[11px] font-semibold shrink-0">
                    {ord.status}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-6 border border-[#e5dfd5] text-center space-y-3">
          <Package className="w-8 h-8 text-accent mx-auto" />
          <p className="text-sm font-medium text-[#1a1a1a]">
            You haven&apos;t placed any orders yet.
          </p>
          <Link
            href="/shop"
            className="inline-block px-5 py-2 rounded-full bg-[#1a1a1a] text-white text-xs font-semibold"
          >
            Explore Jewellery
          </Link>
        </div>
      )}

      {error && (
        <div className="bg-white rounded-2xl p-6 border border-sale/30 text-center text-sm text-sale">
          {error}
        </div>
      )}

      {tracking && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-accent/35 shadow-sm space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-accent/20 pb-4">
            <div>
              <p className="text-xs text-muted">Order Number</p>
              <h2 className="font-heading text-2xl font-bold text-primary">
                {tracking.orderNumber}
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Placed on{" "}
                {new Date(tracking.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}{" "}
                · {tracking.shippingMethod}
                {tracking.paymentMethod ? ` · ${tracking.paymentMethod}` : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted">
                {tracking.city}, {tracking.state} · {tracking.itemsCount} item(s)
              </p>
              <p className="font-bold text-primary text-lg">
                {formatPrice(tracking.totalAmount)}
              </p>
            </div>
          </div>

          {/* Product Details for Tracked Order */}
          {tracking.items && tracking.items.length > 0 && (
            <div className="space-y-3 border-b border-accent/20 pb-6">
              <p className="text-xs uppercase tracking-wider font-semibold text-muted">
                Ordered Jewellery Details
              </p>
              <div className="space-y-3">
                {tracking.items.map((item, i) => (
                  <div
                    key={`${item.name}-${i}`}
                    className="flex items-center gap-3.5 p-3 rounded-xl bg-cream-band border border-[#ebe3d5]"
                  >
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-white border border-[#e5dfd5] shrink-0">
                      <Image
                        src={item.image || "/images/placeholder.jpg"}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      {item.slug ? (
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-sm font-semibold text-[#1a1a1a] hover:text-accent transition truncate block"
                        >
                          {item.name}
                        </Link>
                      ) : (
                        <p className="text-sm font-semibold text-[#1a1a1a] truncate">
                          {item.name}
                        </p>
                      )}
                      <p className="text-xs text-muted">
                        Qty: {item.quantity}
                        {item.selectedSize ? ` · Size: ${item.selectedSize}` : ""}
                        {item.selectedColor ? ` · Finish: ${item.selectedColor}` : ""}
                      </p>
                      <div className="flex flex-wrap gap-2 text-[11px]">
                        {item.customization?.engravingText && (
                          <span className="px-2 py-0.5 rounded-full bg-white border border-accent/40 text-[#1a1a1a] font-medium">
                            Engraving: &ldquo;{item.customization.engravingText}&rdquo;
                          </span>
                        )}
                        {item.customization?.giftWrap && (
                          <span className="px-2 py-0.5 rounded-full bg-blush text-[#1a1a1a] font-medium">
                            Signature Gift Box
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-bold text-[#1a1a1a] shrink-0">
                      {formatPrice(
                        (item.price + (item.customizationFee || 0)) * item.quantity
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tracking.status === "Cancelled" ? (
            <div className="p-4 rounded-xl bg-red-50 text-[#c2185b] font-semibold text-sm text-center">
              This order was cancelled.
            </div>
          ) : (
            <div className="space-y-4">
              {STEPS.map((step, idx) => {
                const completed = idx <= currentIdx;
                const historyEntry = tracking.statusHistory.find(
                  (h) => h.status === step
                );
                return (
                  <div key={step} className="flex items-start gap-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                        completed
                          ? "bg-primary text-white border-primary"
                          : "bg-cream text-muted border-accent/35"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-sm font-semibold ${
                            completed ? "text-primary" : "text-muted"
                          }`}
                        >
                          {step}
                        </p>
                        {historyEntry?.timestamp && (
                          <span className="text-xs text-muted">
                            {new Date(historyEntry.timestamp).toLocaleString(
                              "en-IN"
                            )}
                          </span>
                        )}
                      </div>
                      {historyEntry?.note && (
                        <p className="text-xs text-muted mt-0.5">
                          {historyEntry.note}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm">Loading...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
