"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Upload, Edit3, Search, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface VariantRow {
  size: string;
  color: string;
  sku: string;
  stock: number;
  priceDelta: number;
}

interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  mrp: number;
  stock: number;
  categorySlug: string;
  material: string;
  occasion: string;
  color: string;
  sizes: string[];
  variants?: VariantRow[];
  images: string[];
  colorImages?: Array<{ color: string; images: string[] }>;
}

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  mrp: "",
  stock: "15",
  categorySlug: "necklaces",
  material: "Gold-plated",
  occasion: "Festive",
  color: "Gold",
  sizesText: "Free Size",
  imageUrl: "",
  goldImagesText: "",
  roseGoldImagesText: "",
  silverImagesText: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [variants, setVariants] = useState<VariantRow[]>([]);

  const loadProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    const json = await res.json();
    if (json.success) setProducts(json.data.products || []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.data?.url) {
        setForm((prev) => ({ ...prev, imageUrl: json.data.url }));
        setMsg(json.message || "Image uploaded!");
      } else {
        setMsg(json.error || "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleColorUpload = async (
    field: "goldImagesText" | "roseGoldImagesText" | "silverImagesText",
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setMsg("");
    const uploadedUrls: string[] = [];
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (json.success && json.data?.url) {
        uploadedUrls.push(json.data.url);
      }
    }
    if (uploadedUrls.length > 0) {
      setForm((prev) => {
        const existing = prev[field]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        return {
          ...prev,
          [field]: [...existing, ...uploadedUrls].join(", "),
        };
      });
      setMsg(`Uploaded ${uploadedUrls.length} image(s)!`);
    } else {
      setMsg("Upload failed");
    }
    setUploading(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setVariants([]);
    setShowForm(true);
  };

  const openEdit = (p: AdminProduct) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description || "",
      price: String(p.price),
      mrp: String(p.mrp),
      stock: String(p.stock),
      categorySlug: p.categorySlug,
      material: p.material || "Gold-plated",
      occasion: p.occasion || "Festive",
      color: p.color || "Gold",
      sizesText: (p.sizes || ["Free Size"]).join(", "),
      imageUrl: p.images?.[0] || "",
      goldImagesText:
        p.colorImages?.find((c) => c.color === "Gold")?.images?.join(", ") || "",
      roseGoldImagesText:
        p.colorImages?.find((c) => c.color === "Rose Gold")?.images?.join(", ") ||
        "",
      silverImagesText:
        p.colorImages?.find((c) => c.color === "Silver")?.images?.join(", ") || "",
    });
    setVariants(p.variants || []);
    setShowForm(true);
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      { size: "7", color: "Gold", sku: "", stock: 5, priceDelta: 0 },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const sizes = form.sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const colorImages = [
      {
        color: "Gold",
        images: form.goldImagesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      {
        color: "Rose Gold",
        images: form.roseGoldImagesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      {
        color: "Silver",
        images: form.silverImagesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
    ].filter((c) => c.images.length > 0);

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      mrp: Number(form.mrp),
      stock: Number(form.stock),
      categorySlug: form.categorySlug,
      material: form.material,
      occasion: form.occasion,
      color: form.color,
      sizes: sizes.length > 0 ? sizes : ["Free Size"],
      variants,
      images: [form.imageUrl || colorImages[0]?.images[0] || "/images/placeholder.jpg"],
      colorImages,
    };

    const url = editingId
      ? `/api/admin/products/${editingId}`
      : "/api/admin/products";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setVariants([]);
      await loadProducts();
      setMsg(editingId ? "Product updated!" : "Product added!");
    } else {
      setMsg(json.error || "Could not save product");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setMsg("Product deleted");
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.material.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !catFilter || p.categorySlug === catFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-primary">
            Products &amp; Variants ({filtered.length})
          </h1>
          <p className="text-sm text-muted">
            Create, edit pricing/stock, configure size &amp; finish variants, or upload images.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-5 py-2.5 rounded-full bg-primary text-cream text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-primary-dark transition"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-blush border border-accent/40 text-sm text-primary font-medium">
          {msg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl p-6 border border-accent/35 luxury-shadow space-y-5"
        >
          <div className="flex items-center justify-between border-b border-accent/20 pb-3">
            <h2 className="font-heading text-2xl font-bold text-primary">
              {editingId ? "Edit Jewellery Piece" : "New Jewellery Piece"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-full hover:bg-blush"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Product Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Royal Kundan Necklace"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Category *
              </label>
              <select
                value={form.categorySlug}
                onChange={(e) =>
                  setForm({ ...form, categorySlug: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm bg-white"
              >
                <option value="necklaces">Necklaces</option>
                <option value="earrings">Earrings</option>
                <option value="rings">Rings</option>
                <option value="bracelets">Bracelets</option>
                <option value="bangles">Bangles</option>
                <option value="anklets">Anklets</option>
                <option value="maangtikka">Maangtikka</option>
                <option value="bridal-sets">Bridal Sets</option>
                <option value="gifting">Gifting</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Selling Price (₹) *
              </label>
              <input
                type="number"
                required
                placeholder="e.g. 1799"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                MRP / Original Price (₹) *
              </label>
              <input
                type="number"
                required
                placeholder="e.g. 2249"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Base Stock Quantity *
              </label>
              <input
                type="number"
                required
                placeholder="e.g. 15"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Metal / Material *
              </label>
              <select
                value={form.material}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm bg-white"
              >
                <option value="Gold-plated">Gold-plated</option>
                <option value="Silver">Silver</option>
                <option value="Oxidised">Oxidised</option>
                <option value="Kundan">Kundan</option>
                <option value="Pearl">Pearl</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Available Sizes (comma separated)
              </label>
              <input
                type="text"
                placeholder="e.g. Free Size or 6, 7, 8"
                value={form.sizesText}
                onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Primary Finish / Color
              </label>
              <select
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm bg-white"
              >
                <option value="Gold">Gold</option>
                <option value="Rose Gold">Rose Gold</option>
                <option value="Silver">Silver</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Occasion
              </label>
              <input
                type="text"
                placeholder="e.g. Bridal, Festive, Daily Wear"
                value={form.occasion}
                onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Product Image URL (or Upload to Cloudinary)
              </label>
              <div className="flex flex-wrap gap-3 items-center">
                {form.imageUrl && (
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-accent/40 bg-blush shrink-0">
                    <Image
                      src={form.imageUrl}
                      alt={form.name || "Product preview"}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                )}
                <input
                  type="text"
                  placeholder="https://... or /images/products/..."
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
                />
                <label className="px-4 py-2 rounded-xl border border-primary text-primary text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-blush">
                  <Upload className="w-4 h-4" />
                  {uploading ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Gold Images
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.goldImagesText}
                    onChange={(e) =>
                      setForm({ ...form, goldImagesText: e.target.value })
                    }
                    placeholder="/images/rings/..._1.jpg, ..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-accent/40 text-xs"
                  />
                  <label className="px-3 py-2 rounded-xl border border-primary text-primary text-xs font-semibold cursor-pointer inline-flex items-center gap-1 hover:bg-blush shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? "..." : "Upload"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) =>
                        handleColorUpload("goldImagesText", e.target.files)
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Rose Gold Images
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.roseGoldImagesText}
                    onChange={(e) =>
                      setForm({ ...form, roseGoldImagesText: e.target.value })
                    }
                    placeholder="/images/rings/..._6.jpg, ..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-accent/40 text-xs"
                  />
                  <label className="px-3 py-2 rounded-xl border border-primary text-primary text-xs font-semibold cursor-pointer inline-flex items-center gap-1 hover:bg-blush shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? "..." : "Upload"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) =>
                        handleColorUpload("roseGoldImagesText", e.target.files)
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Silver Images
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.silverImagesText}
                    onChange={(e) =>
                      setForm({ ...form, silverImagesText: e.target.value })
                    }
                    placeholder="/images/rings/..._11.jpg, ..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-accent/40 text-xs"
                  />
                  <label className="px-3 py-2 rounded-xl border border-primary text-primary text-xs font-semibold cursor-pointer inline-flex items-center gap-1 hover:bg-blush shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? "..." : "Upload"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) =>
                        handleColorUpload("silverImagesText", e.target.files)
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Product Description *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe craftsmanship, plating, stones, and styling..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
              />
            </div>
          </div>

          {/* Variants Manager */}
          <div className="bg-cream/60 rounded-xl p-4 border border-accent/25 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Product Variants (Optional Size / Finish / Price Delta)
              </p>
              <button
                type="button"
                onClick={addVariantRow}
                className="text-xs font-semibold text-primary hover:underline"
              >
                + Add Variant
              </button>
            </div>
            {variants.length > 0 && (
              <div className="hidden sm:grid sm:grid-cols-5 gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted px-1">
                <span>Size</span>
                <span>Finish / Color</span>
                <span>Stock</span>
                <span>Price +/- (₹)</span>
                <span>Action</span>
              </div>
            )}
            {variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center p-2 sm:p-0 rounded-lg bg-white/60 sm:bg-transparent">
                <input
                  type="text"
                  placeholder="Size"
                  value={v.size}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].size = e.target.value;
                    setVariants(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-accent/30 text-xs"
                />
                <input
                  type="text"
                  placeholder="Color"
                  value={v.color}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].color = e.target.value;
                    setVariants(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-accent/30 text-xs"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].stock = Number(e.target.value);
                    setVariants(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-accent/30 text-xs"
                />
                <input
                  type="number"
                  placeholder="Price +/-"
                  value={v.priceDelta}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].priceDelta = Number(e.target.value);
                    setVariants(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-accent/30 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setVariants(variants.filter((_, i) => i !== idx))
                  }
                  className="text-xs text-sale hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="px-7 py-2.5 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
          >
            {editingId ? "Update Product" : "Save Product"}
          </button>
        </form>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or material..."
            className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-accent/40 text-sm"
          />
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-4 py-2 rounded-full bg-white border border-accent/40 text-sm"
        >
          <option value="">All Categories</option>
          <option value="necklaces">Necklaces</option>
          <option value="earrings">Earrings</option>
          <option value="rings">Rings</option>
          <option value="bracelets">Bracelets</option>
          <option value="bangles">Bangles</option>
          <option value="anklets">Anklets</option>
          <option value="maangtikka">Maangtikka</option>
          <option value="bridal-sets">Bridal Sets</option>
          <option value="gifting">Gifting</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-accent/25 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-blush/60 text-primary text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price / MRP</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-accent/15">
            {filtered.map((p) => (
              <tr key={p._id} className="hover:bg-cream/40">
                <td className="px-4 py-3 flex items-center gap-3">
                  <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-blush shrink-0">
                    <Image
                      src={p.images?.[0] || "/images/placeholder.jpg"}
                      alt={p.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="text-[11px] text-muted">
                      {p.material} · {(p.variants || []).length} variant(s)
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize text-muted">
                  {p.categorySlug}
                </td>
                <td className="px-4 py-3">
                  <span className="font-bold text-primary">
                    {formatPrice(p.price)}
                  </span>{" "}
                  <span className="text-xs text-muted line-through">
                    {formatPrice(p.mrp)}
                  </span>
                </td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label="Edit product"
                    className="text-primary hover:text-accent p-1.5"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    aria-label="Delete product"
                    className="text-muted hover:text-sale p-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
