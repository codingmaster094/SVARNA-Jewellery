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

  const [editBannerId, setEditBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    ctaText: "Shop Now",
    ctaLink: "/shop",
    image: "/images/products/50-pavan-wedding-gold-set1.jpg",
    videoUrl: "",
    badgeText: "NEW",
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
    if (bRes.success) setBanners(bRes.data.banners || []);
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
          <h2 className="font-heading text-2xl font-bold text-primary">
            {editBannerId ? "Edit Hero Banner" : "Hero Banners"}
          </h2>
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
              <input
                type="text"
                required
                placeholder="CTA Link (/collections/bridal)"
                value={bannerForm.ctaLink}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, ctaLink: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Image URL"
                value={bannerForm.image}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, image: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-accent/40 text-sm"
              />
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
            <input
              type="text"
              required
              placeholder="MP4 Video URL or /videos/... *"
              value={reelForm.videoUrl}
              onChange={(e) =>
                setReelForm({ ...reelForm, videoUrl: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Thumbnail Image URL *"
              value={reelForm.thumbnailUrl}
              onChange={(e) =>
                setReelForm({ ...reelForm, thumbnailUrl: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-accent/40 text-sm"
            />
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
