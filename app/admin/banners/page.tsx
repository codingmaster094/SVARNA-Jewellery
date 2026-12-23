"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Edit3 } from "lucide-react";

interface BannerRow {
  _id: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink: string;
  image: string;
  videoUrl?: string;
  badgeText?: string;
  slideIntervalSeconds?: number;
}

interface ReelRow {
  _id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  caption?: string;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [reels, setReels] = useState<ReelRow[]>([]);
  const [autoSlideSeconds, setAutoSlideSeconds] = useState<number>(6);
  const [savingInterval, setSavingInterval] = useState(false);
  const [intervalSavedMsg, setIntervalSavedMsg] = useState("");

  const [editBannerId, setEditBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    ctaText: "Shop Now",
    ctaLink: "/shop",
    image: "/images/products/50-pavan-wedding-gold-set1.jpg",
    videoUrl: "",
    badgeText: "NEW",
    slideIntervalSeconds: 6,
  });

  const [editReelId, setEditReelId] = useState<string | null>(null);
  const [reelForm, setReelForm] = useState({
    title: "",
    videoUrl: "",
    thumbnailUrl: "/images/products/AKSHAINIE-GOLD-JHUMKA.jpg",
    caption: "",
  });

  const loadAll = useCallback(async () => {
    const [bRes, rRes] = await Promise.all([
      fetch("/api/admin/banners").then((r) => r.json()),
      fetch("/api/admin/reels").then((r) => r.json()),
    ]);
    if (bRes.success) {
      const list: BannerRow[] = bRes.data.banners || [];
      setBanners(list);
      if (list.length > 0 && list[0].slideIntervalSeconds) {
        setAutoSlideSeconds(list[0].slideIntervalSeconds);
      }
    }
    if (rRes.success) setReels(rRes.data.reels || []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const saveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: editBannerId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editBannerId ? { id: editBannerId } : {}),
        ...bannerForm,
      }),
    });
    if (res.ok) {
      setEditBannerId(null);
      setBannerForm({ ...bannerForm, title: "", subtitle: "" });
      loadAll();
    }
  };

  const saveReel = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/reels", {
      method: editReelId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editReelId ? { id: editReelId } : {}),
        ...reelForm,
      }),
    });
    if (res.ok) {
      setEditReelId(null);
      setReelForm({ ...reelForm, title: "", videoUrl: "", caption: "" });
      loadAll();
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="font-heading text-3xl font-bold text-primary">
        Banners &amp; Reels
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Banners */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-2xl font-bold text-primary">
              {editBannerId ? "Edit Hero Banner" : "Hero Banners"}
            </h2>
            <div className="flex items-center gap-2 bg-cream/80 border border-accent/30 rounded-xl px-3 py-1.5">
              <label
                htmlFor="hero-slide-interval"
                className="text-xs font-semibold text-primary whitespace-nowrap"
              >
                Auto-Slide (sec):
              </label>
              <input
                id="hero-slide-interval"
                type="number"
                min={2}
                max={60}
                value={autoSlideSeconds}
                onChange={(e) =>
                  setAutoSlideSeconds(
                    Math.min(60, Math.max(2, Number(e.target.value) || 6))
                  )
                }
                className="w-16 px-2 py-1 rounded-lg border border-accent/40 text-xs bg-white text-center font-semibold"
              />
              <button
                type="button"
                disabled={savingInterval}
                onClick={async () => {
                  setSavingInterval(true);
                  setIntervalSavedMsg("");
                  const res = await fetch("/api/admin/banners", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      applyIntervalToAll: true,
                      slideIntervalSeconds: autoSlideSeconds,
                    }),
                  });
                  setSavingInterval(false);
                  if (res.ok) {
                    setIntervalSavedMsg(`Saved (${autoSlideSeconds}s)`);
                    loadAll();
                  }
                }}
                className="px-3 py-1 rounded-lg bg-primary text-cream text-xs font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {savingInterval ? "..." : "Apply"}
              </button>
              {intervalSavedMsg && (
                <span className="text-[11px] font-medium text-emerald-700">
                  {intervalSavedMsg}
                </span>
              )}
            </div>
          </div>
          <form onSubmit={saveBanner} className="space-y-2.5">
            <input
              type="text"
              required
              placeholder="Banner Title *"
              value={bannerForm.title}
              onChange={(e) =>
                setBannerForm({ ...bannerForm, title: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <input
              type="text"
              placeholder="Subtitle"
              value={bannerForm.subtitle}
              onChange={(e) =>
                setBannerForm({ ...bannerForm, subtitle: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="CTA Text (e.g. Shop Now)"
                value={bannerForm.ctaText}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, ctaText: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
              <input
                type="text"
                placeholder="Badge (e.g. NEW SEASON)"
                value={bannerForm.badgeText}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, badgeText: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
              <div className="flex gap-1.5">
                <select
                  value={
                    [
                      "/shop",
                      "/category/rings",
                      "/category/necklaces",
                      "/category/earrings",
                      "/category/bangles",
                      "/category/bracelets",
                      "/category/pendants",
                      "/collections",
                      "/shop?offerOnly=true",
                      "/track-order",
                    ].includes(bannerForm.ctaLink)
                      ? bannerForm.ctaLink
                      : "custom"
                  }
                  onChange={(e) => {
                    if (e.target.value !== "custom") {
                      setBannerForm({ ...bannerForm, ctaLink: e.target.value });
                    }
                  }}
                  className="px-2.5 py-2 rounded-xl border border-accent/40 text-xs bg-white shrink-0"
                >
                  <option value="custom">Custom URL</option>
                  <option value="/shop">All Jewellery (/shop)</option>
                  <option value="/category/rings">Rings</option>
                  <option value="/category/necklaces">Necklaces</option>
                  <option value="/category/earrings">Studs</option>
                  <option value="/category/bangles">Bangles</option>
                  <option value="/category/bracelets">Bracelets</option>
                  <option value="/category/pendants">Pendants</option>
                  <option value="/collections">Collections</option>
                  <option value="/shop?offerOnly=true">Offers</option>
                  <option value="/track-order">Track Order</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="CTA Link (/shop or custom URL)"
                  value={bannerForm.ctaLink}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, ctaLink: e.target.value })
                  }
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-accent/40 text-sm"
                />
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  placeholder="Image URL"
                  value={bannerForm.image}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, image: e.target.value })
                  }
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-accent/40 text-sm"
                />
                <label className="px-3 py-2 rounded-xl border border-primary text-primary text-xs font-semibold cursor-pointer inline-flex items-center hover:bg-blush shrink-0">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append("file", file);
                      const res = await fetch("/api/admin/upload", {
                        method: "POST",
                        body: fd,
                      });
                      const json = await res.json();
                      if (json.success && json.data?.url) {
                        setBannerForm((prev) => ({
                          ...prev,
                          image: json.data.url,
                        }));
                      }
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                placeholder="Intro Video URL (.mp4, optional)"
                value={bannerForm.videoUrl}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, videoUrl: e.target.value })
                }
                className="col-span-2 px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold"
              >
                {editBannerId ? "Update Banner" : "Add Banner"}
              </button>
              {editBannerId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditBannerId(null);
                    setBannerForm({ ...bannerForm, title: "", subtitle: "" });
                  }}
                  className="px-4 py-2.5 rounded-full border border-accent/40 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          <div className="divide-y divide-accent/15 text-sm">
            {banners.map((b) => (
              <div key={b._id} className="py-2.5 flex justify-between items-center">
                <span>
                  <strong>{b.title}</strong>{" "}
                  <span className="text-xs text-muted">{b.ctaLink}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Edit banner"
                    onClick={() => {
                      setEditBannerId(b._id);
                      setBannerForm({
                        title: b.title,
                        subtitle: b.subtitle || "",
                        ctaText: b.ctaText || "Shop Now",
                        ctaLink: b.ctaLink,
                        image: b.image,
                        videoUrl: b.videoUrl || "",
                        badgeText: b.badgeText || "",
                        slideIntervalSeconds: b.slideIntervalSeconds || autoSlideSeconds,
                      });
                    }}
                    className="text-primary hover:text-accent p-1"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete banner"
                    onClick={async () => {
                      await fetch(`/api/admin/banners?id=${b._id}`, {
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

        {/* Reels */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <h2 className="font-heading text-2xl font-bold text-primary">
            {editReelId ? "Edit Reel" : "Instagram Reels / Videos"}
          </h2>
          <form onSubmit={saveReel} className="space-y-2.5">
            <input
              type="text"
              required
              placeholder="Reel Title *"
              value={reelForm.title}
              onChange={(e) =>
                setReelForm({ ...reelForm, title: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                required
                placeholder="MP4 Video URL or /videos/... *"
                value={reelForm.videoUrl}
                onChange={(e) =>
                  setReelForm({ ...reelForm, videoUrl: e.target.value })
                }
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
              <label className="px-3 py-2 rounded-xl border border-primary text-primary text-xs font-semibold cursor-pointer inline-flex items-center hover:bg-blush shrink-0">
                Upload
                <input
                  type="file"
                  accept="video/mp4,video/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("file", file);
                    const res = await fetch("/api/admin/upload", {
                      method: "POST",
                      body: fd,
                    });
                    const json = await res.json();
                    if (json.success && json.data?.url) {
                      setReelForm((prev) => ({
                        ...prev,
                        videoUrl: json.data.url,
                      }));
                    }
                  }}
                />
              </label>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                required
                placeholder="Thumbnail Image URL *"
                value={reelForm.thumbnailUrl}
                onChange={(e) =>
                  setReelForm({ ...reelForm, thumbnailUrl: e.target.value })
                }
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
              <label className="px-3 py-2 rounded-xl border border-primary text-primary text-xs font-semibold cursor-pointer inline-flex items-center hover:bg-blush shrink-0">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append("file", file);
                    const res = await fetch("/api/admin/upload", {
                      method: "POST",
                      body: fd,
                    });
                    const json = await res.json();
                    if (json.success && json.data?.url) {
                      setReelForm((prev) => ({
                        ...prev,
                        thumbnailUrl: json.data.url,
                      }));
                    }
                  }}
                />
              </label>
            </div>
            <input
              type="text"
              placeholder="Caption (optional)"
              value={reelForm.caption}
              onChange={(e) =>
                setReelForm({ ...reelForm, caption: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold"
              >
                {editReelId ? "Update Reel" : "Add Reel"}
              </button>
              {editReelId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditReelId(null);
                    setReelForm({ ...reelForm, title: "", videoUrl: "", caption: "" });
                  }}
                  className="px-4 py-2.5 rounded-full border border-accent/40 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          <div className="divide-y divide-accent/15 text-sm">
            {reels.map((r) => (
              <div key={r._id} className="py-2.5 flex justify-between items-center">
                <span className="font-semibold truncate pr-2">{r.title}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Edit reel"
                    onClick={() => {
                      setEditReelId(r._id);
                      setReelForm({
                        title: r.title,
                        videoUrl: r.videoUrl,
                        thumbnailUrl: r.thumbnailUrl,
                        caption: r.caption || "",
                      });
                    }}
                    className="text-primary hover:text-accent p-1"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete reel"
                    onClick={async () => {
                      await fetch(`/api/admin/reels?id=${r._id}`, {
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
