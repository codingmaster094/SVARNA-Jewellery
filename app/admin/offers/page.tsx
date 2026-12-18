"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Sparkles, Edit3 } from "lucide-react";

interface CouponItem {
  _id: string;
  code: string;
  discountType: string;
  discountValue: number;
  minOrderValue: number;
  expiresAt?: string;
  usedCount: number;
}

interface OfferItem {
  _id: string;
  title: string;
  badgeText: string;
  scope: "product" | "category" | "all";
  targetProduct?: string;
  targetCategorySlug?: string;
  discountType: "percent" | "flat";
  discountValue: number;
  endDate: string;
  isDealOfTheDay?: boolean;
}

interface SimpleProduct {
  _id: string;
  name: string;
}

export default function AdminOffersPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [products, setProducts] = useState<SimpleProduct[]>([]);

  const [editCouponId, setEditCouponId] = useState<string | null>(null);
  const [couponForm, setCouponForm] = useState(() => ({
    code: "",
    discountType: "percent",
    discountValue: "10",
    minOrderValue: "999",
    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
  }));

  const [editOfferId, setEditOfferId] = useState<string | null>(null);
  const [offerForm, setOfferForm] = useState(() => ({
    title: "",
    badgeText: "DEAL OF THE DAY · 15% OFF",
    scope: "product" as "product" | "category" | "all",
    targetProduct: "",
    targetCategorySlug: "earrings",
    discountType: "percent" as "percent" | "flat",
    discountValue: "15",
    endDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16),
    isDealOfTheDay: true,
  }));

  const loadAll = useCallback(async () => {
    const [cRes, oRes, pRes] = await Promise.all([
      fetch("/api/admin/coupons").then((r) => r.json()),
      fetch("/api/admin/offers").then((r) => r.json()),
      fetch("/api/admin/products").then((r) => r.json()),
    ]);
    if (cRes.success) setCoupons(cRes.data.coupons || []);
    if (oRes.success) setOffers(oRes.data.offers || []);
    if (pRes.success) {
      const list = pRes.data.products || [];
      setProducts(list);
      setOfferForm((prev) =>
        prev.targetProduct || list.length === 0
          ? prev
          : { ...prev, targetProduct: list[0]._id }
      );
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const saveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: editCouponId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editCouponId ? { id: editCouponId } : {}),
        code: couponForm.code,
        discountType: couponForm.discountType,
        discountValue: Number(couponForm.discountValue),
        minOrderValue: Number(couponForm.minOrderValue),
        expiresAt: couponForm.expiresAt,
      }),
    });
    if (res.ok) {
      setEditCouponId(null);
      setCouponForm((prev) => ({ ...prev, code: "" }));
      loadAll();
    }
  };

  const saveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/offers", {
      method: editOfferId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editOfferId ? { id: editOfferId } : {}),
        title: offerForm.title,
        badgeText: offerForm.badgeText,
        scope: offerForm.scope,
        targetProduct:
          offerForm.scope === "product" ? offerForm.targetProduct : undefined,
        targetCategorySlug:
          offerForm.scope === "category"
            ? offerForm.targetCategorySlug
            : undefined,
        discountType: offerForm.discountType,
        discountValue: Number(offerForm.discountValue),
        startDate: new Date().toISOString(),
        endDate: new Date(offerForm.endDate).toISOString(),
        isDealOfTheDay: offerForm.isDealOfTheDay,
      }),
    });
    if (res.ok) {
      setEditOfferId(null);
      setOfferForm((prev) => ({ ...prev, title: "" }));
      loadAll();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-primary">
          Offers, Deal of the Day &amp; Coupons
        </h1>
        <p className="text-sm text-muted">
          Create and edit homepage Deal of the Day spotlights, category/product offers, and checkout coupons.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Coupons */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <h2 className="font-heading text-2xl font-bold text-primary">
            {editCouponId ? "Edit Discount Coupon" : "Discount Coupons"}
          </h2>
          <form onSubmit={saveCoupon} className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Coupon Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. BRIDAL20"
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm({
                    ...couponForm,
                    code: e.target.value.toUpperCase(),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm uppercase"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Discount Type
              </label>
              <select
                value={couponForm.discountType}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discountType: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm bg-white"
              >
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Discount Value *
              </label>
              <input
                type="number"
                required
                value={couponForm.discountValue}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discountValue: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Min Order (₹)
              </label>
              <input
                type="number"
                required
                value={couponForm.minOrderValue}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, minOrderValue: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold hover:bg-primary-dark transition"
              >
                {editCouponId ? "Update Coupon" : "Create Coupon"}
              </button>
              {editCouponId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditCouponId(null);
                    setCouponForm((prev) => ({ ...prev, code: "" }));
                  }}
                  className="px-4 py-2.5 rounded-full border border-accent/40 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-accent/15 text-sm">
            {coupons.map((c) => (
              <div
                key={c._id}
                className="py-2.5 flex justify-between items-center"
              >
                <div>
                  <span className="font-bold text-primary">{c.code}</span>
                  <span className="text-xs text-muted ml-2">
                    {c.discountType === "percent"
                      ? `${c.discountValue}% off`
                      : `₹${c.discountValue} off`}{" "}
                    (Min ₹{c.minOrderValue}) · Used {c.usedCount}×
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Edit coupon"
                    onClick={() => {
                      setEditCouponId(c._id);
                      setCouponForm({
                        code: c.code,
                        discountType: c.discountType,
                        discountValue: String(c.discountValue),
                        minOrderValue: String(c.minOrderValue),
                        expiresAt: c.expiresAt
                          ? new Date(c.expiresAt).toISOString().slice(0, 10)
                          : new Date(Date.now() + 90 * 86400000)
                              .toISOString()
                              .slice(0, 10),
                      });
                    }}
                    className="text-primary hover:text-accent p-1"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete coupon"
                    onClick={async () => {
                      await fetch(`/api/admin/coupons?id=${c._id}`, {
                        method: "DELETE",
                      });
                      loadAll();
                    }}
                    className="text-muted hover:text-sale p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Storefront Offers & Deal of the Day */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <h2 className="font-heading text-2xl font-bold text-primary">
            {editOfferId ? "Edit Offer / Deal" : "Storefront Offers & Deal of the Day"}
          </h2>
          <form onSubmit={saveOffer} className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Offer Headline *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 24-Hour Bridal & Festive Spotlight"
                value={offerForm.title}
                onChange={(e) =>
                  setOfferForm({ ...offerForm, title: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Badge Text
              </label>
              <input
                type="text"
                required
                placeholder="DEAL OF THE DAY · 15% OFF"
                value={offerForm.badgeText}
                onChange={(e) =>
                  setOfferForm({ ...offerForm, badgeText: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Apply To (Scope)
              </label>
              <select
                value={offerForm.scope}
                onChange={(e) =>
                  setOfferForm({
                    ...offerForm,
                    scope: e.target.value as "product" | "category" | "all",
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm bg-white"
              >
                <option value="product">Specific Product</option>
                <option value="category">Category</option>
                <option value="all">All Products</option>
              </select>
            </div>

            {offerForm.scope === "product" && (
              <div className="col-span-2 space-y-1">
                <label className="block text-[11px] font-semibold uppercase text-muted">
                  Featured Product *
                </label>
                <select
                  value={offerForm.targetProduct}
                  onChange={(e) =>
                    setOfferForm({ ...offerForm, targetProduct: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm bg-white"
                >
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {offerForm.scope === "category" && (
              <div className="col-span-2 space-y-1">
                <label className="block text-[11px] font-semibold uppercase text-muted">
                  Category Slug *
                </label>
                <select
                  value={offerForm.targetCategorySlug}
                  onChange={(e) =>
                    setOfferForm({
                      ...offerForm,
                      targetCategorySlug: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm bg-white"
                >
                  <option value="necklaces">necklaces</option>
                  <option value="earrings">earrings</option>
                  <option value="rings">rings</option>
                  <option value="bracelets">bracelets</option>
                  <option value="bangles">bangles</option>
                  <option value="anklets">anklets</option>
                  <option value="maangtikka">maangtikka</option>
                  <option value="bridal-sets">bridal-sets</option>
                  <option value="gifting">gifting</option>
                </select>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Discount Type
              </label>
              <select
                value={offerForm.discountType}
                onChange={(e) =>
                  setOfferForm({
                    ...offerForm,
                    discountType: e.target.value as "percent" | "flat",
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm bg-white"
              >
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Discount Value *
              </label>
              <input
                type="number"
                required
                value={offerForm.discountValue}
                onChange={(e) =>
                  setOfferForm({ ...offerForm, discountValue: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="col-span-2 space-y-1">
              <label className="block text-[11px] font-semibold uppercase text-muted">
                Countdown End Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={offerForm.endDate}
                onChange={(e) =>
                  setOfferForm({ ...offerForm, endDate: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <label className="col-span-2 flex items-center gap-2 text-xs font-semibold text-primary cursor-pointer py-1">
              <input
                type="checkbox"
                checked={offerForm.isDealOfTheDay}
                onChange={(e) =>
                  setOfferForm({
                    ...offerForm,
                    isDealOfTheDay: e.target.checked,
                  })
                }
                className="accent-primary w-4 h-4"
              />
              <Sparkles className="w-4 h-4 text-accent" />
              <span>Feature as &ldquo;Deal of the Day&rdquo; on Home Page</span>
            </label>

            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold hover:bg-primary-dark transition"
              >
                {editOfferId ? "Update Offer" : "Create Offer"}
              </button>
              {editOfferId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditOfferId(null);
                    setOfferForm((prev) => ({ ...prev, title: "" }));
                  }}
                  className="px-4 py-2.5 rounded-full border border-accent/40 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-accent/15 text-sm">
            {offers.map((o) => (
              <div
                key={o._id}
                className="py-2.5 flex justify-between items-center gap-2"
              >
                <div>
                  <p className="font-semibold text-primary flex items-center gap-2">
                    <span>{o.title}</span>
                    {o.isDealOfTheDay && (
                      <span className="px-2 py-0.5 rounded-full bg-sale text-white text-[10px] font-bold">
                        DEAL OF THE DAY
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted">
                    {o.badgeText} · {o.scope} · {o.discountValue}
                    {o.discountType === "percent" ? "%" : "₹"} · Ends{" "}
                    {new Date(o.endDate).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Edit offer"
                    onClick={() => {
                      setEditOfferId(o._id);
                      setOfferForm({
                        title: o.title,
                        badgeText: o.badgeText,
                        scope: o.scope,
                        targetProduct: o.targetProduct || products[0]?._id || "",
                        targetCategorySlug: o.targetCategorySlug || "earrings",
                        discountType: o.discountType,
                        discountValue: String(o.discountValue),
                        endDate: new Date(o.endDate).toISOString().slice(0, 16),
                        isDealOfTheDay: Boolean(o.isDealOfTheDay),
                      });
                    }}
                    className="text-primary hover:text-accent p-1"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete offer"
                    onClick={async () => {
                      await fetch(`/api/admin/offers?id=${o._id}`, {
                        method: "DELETE",
                      });
                      loadAll();
                    }}
                    className="text-muted hover:text-sale p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
