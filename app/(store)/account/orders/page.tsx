"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  ArrowRight,
  XCircle,
  RotateCcw,
  RefreshCw,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useStore } from "@/components/providers/StoreProvider";

interface OrderListItem {
  _id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  payment: { method: string; status: string };
  items: Array<{
    name: string;
    slug: string;
    image?: string;
    quantity: number;
    unitPrice: number;
  }>;
  returnOrExchange?: {
    type: "return" | "exchange";
    reason: string;
    exchangeNote?: string;
  };
}

export default function MyOrdersPage() {
  const { notify } = useStore();
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalState, setModalState] = useState<{
    orderId: string;
    orderNumber: string;
    action: "cancel" | "return" | "exchange";
  } | null>(null);
  const [reason, setReason] = useState("");
  const [exchangeNote, setExchangeNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const r = await fetch("/api/orders", { cache: "no-store" });
      const json = await r.json();
      if (json.success) setOrders(json.data?.orders || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalState) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/orders/${modalState.orderId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: modalState.action,
          reason,
          exchangeNote,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Action failed", "error");
        return;
      }
      notify(json.message || "Order updated");
      setModalState(null);
      setReason("");
      setExchangeNote("");
      await loadOrders();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="border-b border-accent/25 pb-4 flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
            Order History
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
            My Orders
          </h1>
        </div>
        <Link
          href="/account"
          className="text-xs font-semibold text-primary hover:underline"
        >
          Manage Saved Addresses →
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/70 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-accent/25 space-y-3">
          <Package className="w-8 h-8 text-accent mx-auto" />
          <p className="font-heading text-2xl font-bold text-primary">
            No orders yet
          </p>
          <Link
            href="/shop"
            className="inline-block px-6 py-2.5 rounded-full bg-primary text-cream text-sm font-semibold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const canCancel = ["Placed", "Confirmed", "Packed"].includes(
              order.status
            );
            const canReturnOrExchange = order.status === "Delivered";

            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-accent/25 space-y-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-accent/15 pb-3">
                  <div>
                    <p className="text-xs text-muted">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {order.payment?.method?.toUpperCase()}
                    </p>
                    <p className="font-heading text-xl font-bold text-primary">
                      {order.orderNumber}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        order.status === "Cancelled"
                          ? "bg-red-50 text-sale"
                          : order.status.includes("Return") ||
                              order.status.includes("Exchange")
                            ? "bg-amber-50 text-amber-800"
                            : "bg-blush text-primary"
                      }`}
                    >
                      {order.status}
                    </span>
                    <p className="font-bold text-primary">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.slug}-${idx}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-cream/60 border border-accent/15"
                    >
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-blush shrink-0">
                        <Image
                          src={item.image || "/images/placeholder.jpg"}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 text-xs">
                        <Link
                          href={`/product/${item.slug}`}
                          className="font-semibold text-ink hover:text-primary truncate block"
                        >
                          {item.name}
                        </Link>
                        <p className="text-muted">
                          Qty: {item.quantity} · {formatPrice(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {order.returnOrExchange?.reason && (
                  <p className="text-xs text-muted bg-cream px-3 py-2 rounded-lg">
                    <strong>
                      {order.returnOrExchange.type === "return"
                        ? "Return"
                        : "Exchange"}{" "}
                      Reason:
                    </strong>{" "}
                    {order.returnOrExchange.reason}
                    {order.returnOrExchange.exchangeNote &&
                      ` (${order.returnOrExchange.exchangeNote})`}
                  </p>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-accent/15">
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() =>
                        setModalState({
                          orderId: order._id,
                          orderNumber: order.orderNumber,
                          action: "cancel",
                        })
                      }
                      className="px-4 py-2 rounded-full border border-sale/40 text-sale text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-red-50 transition"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel Order
                    </button>
                  )}

                  {canReturnOrExchange && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setModalState({
                            orderId: order._id,
                            orderNumber: order.orderNumber,
                            action: "return",
                          })
                        }
                        className="px-4 py-2 rounded-full border border-accent/60 text-ink text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-cream transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Return
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setModalState({
                            orderId: order._id,
                            orderNumber: order.orderNumber,
                            action: "exchange",
                          })
                        }
                        className="px-4 py-2 rounded-full border border-accent/60 text-ink text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-cream transition"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Exchange
                      </button>
                    </>
                  )}

                  <Link
                    href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                    className="px-4 py-2 rounded-full bg-primary text-cream text-xs font-semibold inline-flex items-center gap-1 hover:bg-primary-dark transition"
                  >
                    Track Order <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel / Return / Exchange Modal */}
      {modalState && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setModalState(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl p-6 border border-accent/40 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-accent/20 pb-3">
              <h2 className="font-heading text-2xl font-bold text-primary capitalize">
                {modalState.action} Order · {modalState.orderNumber}
              </h2>
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="p-1 rounded-full hover:bg-blush"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  Reason for {modalState.action}
                </label>
                <select
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-accent/40 text-sm bg-white"
                >
                  <option value="">Select a reason</option>
                  {modalState.action === "cancel" ? (
                    <>
                      <option value="Ordered by mistake">Ordered by mistake</option>
                      <option value="Need to change delivery address">
                        Need to change delivery address
                      </option>
                      <option value="Found a different design">
                        Found a different design
                      </option>
                    </>
                  ) : (
                    <>
                      <option value="Size / fit issue">Size / fit issue</option>
                      <option value="Damaged or defective item">
                        Damaged or defective item
                      </option>
                      <option value="Different from expectations">
                        Different from expectations
                      </option>
                    </>
                  )}
                </select>
              </div>

              {modalState.action === "exchange" && (
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    Preferred Replacement (Size / Color / Design)
                  </label>
                  <input
                    type="text"
                    value={exchangeNote}
                    onChange={(e) => setExchangeNote(e.target.value)}
                    placeholder="e.g. Ring Size 8 or Rose Gold finish"
                    className="w-full px-3 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
              >
                {submitting
                  ? "Submitting..."
                  : `Confirm ${modalState.action.toUpperCase()}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
