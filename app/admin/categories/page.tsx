"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, Edit3 } from "lucide-react";

interface CatItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

interface ColItem {
  _id: string;
  name: string;
  slug: string;
  tagline?: string;
  description?: string;
  bannerImage?: string;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CatItem[]>([]);
  const [collections, setCollections] = useState<ColItem[]>([]);

  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("");

  const [editColId, setEditColId] = useState<string | null>(null);
  const [colName, setColName] = useState("");
  const [colTagline, setColTagline] = useState("");
  const [colImage, setColImage] = useState("");

  const loadAll = useCallback(async () => {
    const [cRes, colRes] = await Promise.all([
      fetch("/api/admin/categories").then((r) => r.json()),
      fetch("/api/admin/collections").then((r) => r.json()),
    ]);
    if (cRes.success) setCategories(cRes.data.categories || []);
    if (colRes.success) setCollections(colRes.data.collections || []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: editCatId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editCatId ? { id: editCatId } : {}),
        name: catName,
        description: catDesc,
        image: catImage,
      }),
    });
    if (res.ok) {
      setEditCatId(null);
      setCatName("");
      setCatDesc("");
      setCatImage("");
      loadAll();
    }
  };

  const saveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/collections", {
      method: editColId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(editColId ? { id: editColId } : {}),
        name: colName,
        tagline: colTagline,
        bannerImage: colImage,
      }),
    });
    if (res.ok) {
      setEditColId(null);
      setColName("");
      setColTagline("");
      setColImage("");
      loadAll();
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="font-heading text-3xl font-bold text-primary">
        Categories &amp; Collections
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Categories */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <h2 className="font-heading text-2xl font-bold text-primary">
            {editCatId ? "Edit Category" : "Categories"}
          </h2>
          <form onSubmit={saveCategory} className="space-y-2.5">
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Category name *"
              className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <input
              type="text"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Description (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <input
              type="text"
              value={catImage}
              onChange={(e) => setCatImage(e.target.value)}
              placeholder="Image URL (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold"
              >
                {editCatId ? "Update Category" : "Add Category"}
              </button>
              {editCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditCatId(null);
                    setCatName("");
                    setCatDesc("");
                    setCatImage("");
                  }}
                  className="px-4 py-2.5 rounded-full border border-accent/40 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-accent/15 text-sm">
            {categories.map((c) => (
              <div key={c._id} className="py-2.5 flex justify-between items-center">
                <div>
                  <strong>{c.name}</strong>{" "}
                  <span className="text-xs text-muted">/{c.slug}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Edit category"
                    onClick={() => {
                      setEditCatId(c._id);
                      setCatName(c.name);
                      setCatDesc(c.description || "");
                      setCatImage(c.image || "");
                    }}
                    className="text-primary hover:text-accent p-1"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete category"
                    onClick={async () => {
                      await fetch(`/api/admin/categories?id=${c._id}`, {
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

        {/* Collections */}
        <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4">
          <h2 className="font-heading text-2xl font-bold text-primary">
            {editColId ? "Edit Collection" : "Collections"}
          </h2>
          <form onSubmit={saveCollection} className="space-y-2.5">
            <input
              type="text"
              required
              value={colName}
              onChange={(e) => setColName(e.target.value)}
              placeholder="Collection name *"
              className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <input
              type="text"
              value={colTagline}
              onChange={(e) => setColTagline(e.target.value)}
              placeholder="Tagline (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <input
              type="text"
              value={colImage}
              onChange={(e) => setColImage(e.target.value)}
              placeholder="Banner Image URL (optional)"
              className="w-full px-3.5 py-2 rounded-xl border border-accent/40 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-primary text-cream text-xs font-semibold"
              >
                {editColId ? "Update Collection" : "Add Collection"}
              </button>
              {editColId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditColId(null);
                    setColName("");
                    setColTagline("");
                    setColImage("");
                  }}
                  className="px-4 py-2.5 rounded-full border border-accent/40 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-accent/15 text-sm">
            {collections.map((c) => (
              <div key={c._id} className="py-2.5 flex justify-between items-center">
                <div>
                  <strong>{c.name}</strong>{" "}
                  <span className="text-xs text-muted">/{c.slug}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Edit collection"
                    onClick={() => {
                      setEditColId(c._id);
                      setColName(c.name);
                      setColTagline(c.tagline || "");
                      setColImage(c.bannerImage || "");
                    }}
                    className="text-primary hover:text-accent p-1"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete collection"
                    onClick={async () => {
                      await fetch(`/api/admin/collections?id=${c._id}`, {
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
