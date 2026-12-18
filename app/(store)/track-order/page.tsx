"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, CheckCircle2, Clock } from "lucide-react";
import { formatPrice } from "@/lib/utils";

const STEPS = [
  "Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

interface TrackingData {
  orderNumber: string;
  status: string;
  statusHistory: Array<{ status: string; timestamp: string; note?: string }>;
  createdAt: string;
  shippingMethod: string;
  city: string;
  state: string;
  itemsCount: number;
  totalAmount: number;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    searchParams.get("orderNumber") || ""
  );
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
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = searchParams.get("orderNumber");
    if (!initial) return;
    const timer = setTimeout(() => {
      fetchTracking(initial);
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams, fetchTracking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderNumber);
  };

  const currentIdx = tracking ? STEPS.indexOf(tracking.status) : -1;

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

      {error && (
        <div className="bg-white rounded-2xl p-6 border border-sale/30 text-center text-sm text-sale">
          {error}
        </div>
      )}

      {tracking && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-accent/35 luxury-shadow space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-accent/20 pb-4">
            <div>
              <p className="text-xs text-muted">Order Number</p>
              <h2 className="font-heading text-2xl font-bold text-primary">
                {tracking.orderNumber}
              </h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted">
                {tracking.city}, {tracking.state} · {tracking.itemsCount} item(s)
              </p>
              <p className="font-bold text-primary">
                {formatPrice(tracking.totalAmount)}
              </p>
            </div>
          </div>

          {tracking.status === "Cancelled" ? (
            <div className="p-4 rounded-xl bg-red-50 text-sale font-semibold text-sm text-center">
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
                          ? "bg-primary text-cream border-primary"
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
