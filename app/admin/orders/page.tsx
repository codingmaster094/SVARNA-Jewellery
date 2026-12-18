"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { formatPrice } from "@/lib/utils";

const STATUSES = [
  "Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Return Requested",
  "Returned",
  "Exchange Requested",
  "Exchanged",
];

interface AdminOrder {
  _id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  payment: { method: string; status: string };
  shippingAddress: { fullName: string; phone?: string; city: string; pincode?: string };
  items?: Array<{ name: string; quantity: number }>;
  returnOrExchange?: { type: string; reason: string; exchangeNote?: string };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const loadOrders = useCallback(async () => {
    const res = await fetch("/api/admin/orders");
    const json = await res.json();
    if (json.success) setOrders(json.data.orders || []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const updateStatus = async (orderId: string, status: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) loadOrders();
  };

  const filtered = orders.filter((o) => {
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Returns/Exchanges"
        ? o.status.includes("Return") || o.status.includes("Exchange")
        : o.status === statusFilter);
    const matchesSearch =
      !search.trim() ||
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.shippingAddress.fullName.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-bold text-primary">
          Order Management ({filtered.length})
        </h1>
        <div className="relative w-64">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID or Customer..."
            className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-accent/40 text-sm"
          />
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", "Confirmed", "Packed", "Shipped", "Delivered", "Returns/Exchanges", "Cancelled"].map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                statusFilter === tab
                  ? "bg-primary text-cream border-primary"
                  : "bg-white text-ink border-accent/35 hover:border-primary"
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      <div className="bg-white rounded-2xl border border-accent/25 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-blush/60 text-primary text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer &amp; Items</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-accent/15">
            {filtered.map((o) => (
              <tr key={o._id} className="hover:bg-cream/40">
                <td className="px-4 py-3">
                  <p className="font-semibold text-primary">{o.orderNumber}</p>
                  <p className="text-[11px] text-muted">
                    {new Date(o.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs space-y-0.5">
                  <p className="font-semibold">
                    {o.shippingAddress.fullName} · {o.shippingAddress.city}
                  </p>
                  {o.items && (
                    <p className="text-muted">
                      {o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                    </p>
                  )}
                  {o.returnOrExchange?.reason && (
                    <p className="text-amber-800 font-medium">
                      {o.returnOrExchange.type.toUpperCase()}:{" "}
                      {o.returnOrExchange.reason}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs uppercase">
                  {o.payment.method} · {o.payment.status}
                </td>
                <td className="px-4 py-3 font-bold">
                  {formatPrice(o.totalAmount)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-accent/40 text-xs font-semibold bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
