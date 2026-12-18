"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  IndianRupee,
  Package,
  Gem,
  Users,
  AlertTriangle,
  Plus,
  Percent,
  Image as ImageIcon,
  TrendingUp,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface StatsResponse {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalUsers: number;
    avgOrderValue: number;
    statusBreakdown: Record<string, number>;
  };
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    shippingAddress?: { fullName?: string; city?: string };
  }>;
  lowStock: Array<{
    _id: string;
    name: string;
    slug: string;
    stock: number;
    price: number;
    categorySlug?: string;
  }>;
}

const PIPELINE_STATUSES = [
  "Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Return Requested",
  "Exchange Requested",
  "Cancelled",
];

export default function AdminDashboardPage() {
  const [data, setData] = useState<StatsResponse | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch("/api/admin/stats")
        .then((r) => r.json())
        .then((json) => {
          if (json.success) setData(json.data);
        })
        .catch(() => {});
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const cards = [
    {
      label: "Total Revenue",
      value: data ? formatPrice(data.stats.totalRevenue) : "—",
      sub: data
        ? `Avg Order: ${formatPrice(data.stats.avgOrderValue)}`
        : "Loading...",
      icon: IndianRupee,
    },
    {
      label: "Total Orders",
      value: data ? data.stats.totalOrders : "—",
      sub: data
        ? `${data.stats.statusBreakdown?.Confirmed || 0} awaiting pack`
        : "Loading...",
      icon: Package,
    },
    {
      label: "Catalog Products",
      value: data ? data.stats.totalProducts : "—",
      sub: data ? `${data.lowStock.length} low stock` : "Loading...",
      icon: Gem,
    },
    {
      label: "Registered Patrons",
      value: data ? data.stats.totalUsers : "—",
      sub: "Active accounts",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
            Store Overview
          </h1>
          <p className="text-sm text-muted">
            Monitor revenue, manage inventory &amp; variants, process orders, and curate campaigns.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/products"
            className="px-4 py-2 rounded-full bg-primary text-cream text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-primary-dark transition"
          >
            <Plus className="w-3.5 h-3.5" /> Add Product
          </Link>
          <Link
            href="/admin/offers"
            className="px-4 py-2 rounded-full bg-white border border-accent/40 text-primary text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-blush transition"
          >
            <Percent className="w-3.5 h-3.5" /> New Coupon / Offer
          </Link>
          <Link
            href="/admin/banners"
            className="px-4 py-2 rounded-full bg-white border border-accent/40 text-primary text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-blush transition"
          >
            <ImageIcon className="w-3.5 h-3.5" /> Banners &amp; Reels
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl p-5 border border-accent/30 luxury-shadow flex items-center justify-between"
            >
              <div>
                <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                  {c.label}
                </p>
                <p className="text-2xl font-bold text-primary mt-1">{c.value}</p>
                <p className="text-[11px] text-muted mt-0.5">{c.sub}</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blush flex items-center justify-center text-primary">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Pipeline Breakdown */}
      <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent" /> Order Status Pipeline
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-primary underline"
          >
            Open Order Manager →
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
          {PIPELINE_STATUSES.map((st) => {
            const count = data?.stats.statusBreakdown?.[st] || 0;
            return (
              <Link
                key={st}
                href={`/admin/orders?status=${encodeURIComponent(st)}`}
                className="p-3 rounded-xl bg-cream/70 border border-accent/20 hover:border-primary text-center transition"
              >
                <p className="text-lg font-bold text-primary">{count}</p>
                <p className="text-[11px] text-muted font-medium truncate">
                  {st}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl font-bold text-primary">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs text-primary font-semibold underline"
            >
              Manage All
            </Link>
          </div>
          <div className="divide-y divide-accent/15 text-sm">
            {(data?.recentOrders || []).map((o) => (
              <div
                key={o._id}
                className="py-3 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-primary">{o.orderNumber}</p>
                  <p className="text-xs text-muted">
                    {o.shippingAddress?.fullName || "Customer"} ·{" "}
                    {new Date(o.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-0.5 rounded-full bg-blush text-primary text-xs font-semibold">
                    {o.status}
                  </span>
                  <p className="font-bold text-xs mt-1">
                    {formatPrice(o.totalAmount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-sale" /> Low Stock Alerts
            </h2>
            <Link
              href="/admin/products"
              className="text-xs text-primary font-semibold underline"
            >
              Update Stock
            </Link>
          </div>
          <div className="divide-y divide-accent/15 text-sm">
            {(data?.lowStock || []).map((p) => (
              <div
                key={p._id}
                className="py-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{p.name}</p>
                  <p className="text-xs text-muted capitalize">
                    {p.categorySlug} · {formatPrice(p.price)}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-sale text-xs font-bold shrink-0">
                  {p.stock} left
                </span>
              </div>
            ))}
            {data && data.lowStock.length === 0 && (
              <p className="text-xs text-muted py-4">
                All products are well stocked.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
