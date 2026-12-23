"use client";

import React from "react";
import { X, RotateCcw } from "lucide-react";

const CATEGORIES = [
  { label: "All Categories", value: "" },
  { label: "Necklaces", value: "necklaces" },
  { label: "Studs", value: "earrings" },
  { label: "Rings", value: "rings" },
  { label: "Bracelets", value: "bracelets" },
  { label: "Bangles", value: "bangles" },
  { label: "Anklets", value: "anklets" },
  { label: "Maangtikka", value: "maangtikka" },
  { label: "Bridal Sets", value: "bridal-sets" },
  { label: "Gifting", value: "gifting" },
];

const MATERIALS = ["Gold-plated", "Silver", "Oxidised", "Kundan", "Pearl"];
const OCCASIONS = ["Bridal", "Festive", "Daily Wear", "Party", "Gifting"];
const COLORS = ["Gold", "Rose Gold", "Silver", "Emerald", "Ruby", "Pearl White"];
const SIZES = ["Free Size", "6", "7", "8", "9", "10", "2.4", "2.6", "2.8"];

interface FilterSidebarProps {
  filters: Record<string, string>;
  onChangeFilter: (key: string, value: string | null) => void;
  onReset: () => void;
  hideCategory?: boolean;
  onClose?: () => void;
  availableColors?: string[];
}

export default function FilterSidebar({
  filters,
  onChangeFilter,
  onReset,
  hideCategory = false,
  onClose,
  availableColors,
}: FilterSidebarProps) {
  const toggleMulti = (key: string, item: string) => {
    const current = (filters[key] || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.includes(item);
    const next = exists
      ? current.filter((i) => i !== item)
      : [...current, item];
    onChangeFilter(key, next.length > 0 ? next.join(",") : null);
  };

  const activeCat = filters.category || "";
  const baseColors = ["Gold", "Rose Gold", "Silver"];
  const colorOptions =
    availableColors && availableColors.length > 0
      ? baseColors.filter((c) => availableColors.includes(c))
      : baseColors;
  const materialOptions = [
    "18K Gold & Lab-Grown Diamond",
    "Gold-plated",
    "Silver",
  ];
  const occasionOptions = [
    "Engagement & Festive",
    "Bridal",
    "Festive",
    "Daily Wear",
    "Party",
    "Gifting",
  ];
  const sizeOptions =
    activeCat === "rings"
      ? ["6", "7", "8", "9", "10"]
      : activeCat === "bangles"
        ? ["2.4", "2.6", "2.8"]
        : activeCat === "necklaces" || activeCat === "pendants"
          ? ["Free Size", "16 in", "18 in"]
          : activeCat === "earrings"
            ? ["Free Size"]
            : ["Free Size", "6", "7", "8", "9", "10", "16 in", "18 in", "2.4", "2.6", "2.8"];

  const selectedMaterials = (filters.material || "").split(",");
  const selectedOccasions = (filters.occasion || "").split(",");
  const maxPrice = Number(filters.maxPrice || 25000);

  return (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between border-b border-accent/25 pb-3">
        <h3 className="font-heading text-xl font-bold text-primary">Filters</h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose?.();
            }}
            className="text-xs font-medium text-muted hover:text-primary inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="p-1 rounded-lg hover:bg-blush"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Category */}
      {!hideCategory && (
        <div>
          <p className="font-semibold text-ink mb-2">Category</p>
          <select
            value={filters.category || ""}
            onChange={(e) => onChangeFilter("category", e.target.value || null)}
            className="w-full px-3 py-2 rounded-xl border border-accent/35 bg-white text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="font-semibold text-ink">Max Price</p>
          <span className="text-xs font-semibold text-primary">
            Up to ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>
        <input
          type="range"
          min={499}
          max={25000}
          step={500}
          value={maxPrice}
          onChange={(e) => onChangeFilter("maxPrice", e.target.value)}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-[11px] text-muted mt-1">
          <span>₹499</span>
          <span>₹25,000+</span>
        </div>
      </div>

      {/* Material */}
      <div>
        <p className="font-semibold text-ink mb-2">Metal / Material</p>
        <div className="space-y-1.5">
          {materialOptions.map((mat) => (
            <label key={mat} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedMaterials.includes(mat)}
                onChange={() => toggleMulti("material", mat)}
                className="accent-primary rounded"
              />
              <span>{mat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <p className="font-semibold text-ink mb-2">Occasion</p>
        <div className="space-y-1.5">
          {occasionOptions.map((occ) => (
            <label key={occ} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedOccasions.includes(occ)}
                onChange={() => toggleMulti("occasion", occ)}
                className="accent-primary rounded"
              />
              <span>{occ}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <p className="font-semibold text-ink mb-2">Color</p>
        <div className="flex flex-wrap gap-1.5">
          {colorOptions.map((c) => {
            const active = filters.color === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => onChangeFilter("color", active ? null : c)}
                className={`px-2.5 py-1 rounded-full text-xs border transition ${
                  active
                    ? "bg-primary text-cream border-primary"
                    : "bg-white border-accent/35 text-ink hover:border-primary"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div>
        <p className="font-semibold text-ink mb-2">Size</p>
        <div className="flex flex-wrap gap-1.5">
          {sizeOptions.map((s) => {
            const active = filters.size === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onChangeFilter("size", active ? null : s)}
                className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                  active
                    ? "bg-primary text-cream border-primary"
                    : "bg-white border-accent/35 text-ink hover:border-primary"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating & Discount */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="font-semibold text-ink mb-1.5">Min Rating</p>
          <select
            value={filters.minRating || ""}
            onChange={(e) => onChangeFilter("minRating", e.target.value || null)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-accent/35 bg-white text-xs"
          >
            <option value="">Any</option>
            <option value="4">4★ &amp; above</option>
            <option value="4.5">4.5★ &amp; above</option>
          </select>
        </div>

        <div>
          <p className="font-semibold text-ink mb-1.5">Discount</p>
          <select
            value={filters.minDiscount || ""}
            onChange={(e) =>
              onChangeFilter("minDiscount", e.target.value || null)
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-accent/35 bg-white text-xs"
          >
            <option value="">Any</option>
            <option value="10">10% &amp; more</option>
            <option value="20">20% &amp; more</option>
            <option value="30">30% &amp; more</option>
          </select>
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2 pt-2 border-t border-accent/20">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStock === "true"}
            onChange={(e) =>
              onChangeFilter("inStock", e.target.checked ? "true" : null)
            }
            className="accent-primary"
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.offerOnly === "true"}
            onChange={(e) =>
              onChangeFilter("offerOnly", e.target.checked ? "true" : null)
            }
            className="accent-primary"
          />
          <span className="text-sale font-medium">Offers &amp; Deals Only</span>
        </label>
      </div>
    </div>
  );
}
