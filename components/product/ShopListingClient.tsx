"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { SlidersHorizontal, ArrowUpDown, Sparkles, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ProductDTO } from "@/types/store";
import ProductCard from "@/components/product/ProductCard";
import FilterSidebar from "@/components/product/FilterSidebar";

interface ShopListingClientProps {
  title: string;
  subtitle?: string;
  products: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
  hideCategory?: boolean;
  fixedCategory?: string;
  fixedCollection?: string;
  hideHeader?: boolean;
}

export default function ShopListingClient({
  title,
  subtitle,
  products: initialProducts,
  total: initialTotal,
  page: initialPage,
  totalPages: initialTotalPages,
  hideCategory = false,
  fixedCategory,
  fixedCollection,
  hideHeader = false,
}: ShopListingClientProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [filters, setFilters] = useState<Record<string, string>>(() => {
    const obj: Record<string, string> = {};
    searchParams.forEach((v, k) => {
      obj[k] = v;
    });
    return obj;
  });

  const isFirstRender = useRef(true);

  const fetchFiltered = useCallback(
    async (nextFilters: Record<string, string>, syncUrl = true) => {
      const qs = new URLSearchParams();
      Object.entries(nextFilters).forEach(([k, v]) => {
        if (v) qs.set(k, v);
      });

      if (syncUrl && typeof window !== "undefined") {
        const queryString = qs.toString();
        const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
        window.history.replaceState(null, "", nextUrl);
      }

      const apiQs = new URLSearchParams(qs.toString());
      if (fixedCategory) apiQs.set("category", fixedCategory);
      if (fixedCollection) apiQs.set("collection", fixedCollection);
      if (!apiQs.get("limit")) apiQs.set("limit", "12");

      setLoading(true);
      try {
        const res = await fetch(`/api/products?${apiQs.toString()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const json = await res.json();
          const data = json.data;
          setProducts(data.products || []);
          setTotal(data.total ?? 0);
          setPage(data.page ?? 1);
          setTotalPages(data.totalPages ?? 1);
        }
      } finally {
        setLoading(false);
      }
    },
    [fixedCategory, fixedCollection, pathname]
  );

  // Sync when user navigates via Header search or links
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const next: Record<string, string> = {};
    searchParams.forEach((v, k) => {
      next[k] = v;
    });
    const timer = setTimeout(() => {
      setFilters(next);
      fetchFiltered(next, false);
    }, 0);
    const availableColors = Array.from(
    new Set(
      products.flatMap((p) => [
        p.color,
        ...(p.colorImages?.map((c) => c.color) || []),
      ]).filter(Boolean)
    )
  );

  return () => clearTimeout(timer);
  }, [searchParams, fetchFiltered]);

  const handleChangeFilter = (key: string, value: string | null) => {
    const next = { ...filters };
    if (!value) {
      delete next[key];
    } else {
      next[key] = value;
    }
    if (key !== "page") {
      delete next.page;
    }
    setFilters(next);
    fetchFiltered(next, true);
  };

  const handleReset = () => {
    setFilters({});
    fetchFiltered({}, true);
  };

  const displayTitle = filters.search
    ? `Search: "${filters.search}"`
    : title;

  const availableColors = Array.from(
    new Set(
      products.flatMap((p) => [
        p.color,
        ...(p.colorImages?.map((c) => c.color) || []),
      ]).filter(Boolean)
    )
  );

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-accent/25 pb-6 mb-8">
        {!hideHeader ? (
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
              Svarna Fine Collection
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary mt-1">
              {displayTitle}
            </h1>
            {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
          </div>
        ) : (
          <div />
        )}

        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Search inline */}
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              value={filters.search || ""}
              onChange={(e) =>
                handleChangeFilter("search", e.target.value || null)
              }
              placeholder="Filter by keyword..."
              className="pl-8 pr-3 py-2 rounded-full bg-white border border-accent/40 text-sm focus:outline-none focus:border-primary w-full sm:w-52"
            />
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-accent/40 text-sm font-medium text-primary"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white border border-accent/40 text-sm">
            <ArrowUpDown className="w-4 h-4 text-accent" />
            <select
              value={filters.sort || "newest"}
              onChange={(e) => handleChangeFilter("sort", e.target.value)}
              aria-label="Sort products"
              className="bg-transparent focus:outline-none text-sm font-medium text-ink"
            >
              <option value="newest">Newest First</option>
              <option value="popularity">Best Sellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount">Highest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-1">
          <div className="bg-white rounded-2xl p-5 border border-accent/25 sticky top-28">
            <FilterSidebar
              filters={filters}
              onChangeFilter={handleChangeFilter}
              onReset={handleReset}
              hideCategory={hideCategory}
              availableColors={availableColors}
            />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3 space-y-6">
          {/* Active Filter Chips */}
          {Object.entries(filters).filter(
            ([k, v]) => v && k !== "page" && k !== "sort"
          ).length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(filters)
                .filter(([k, v]) => v && k !== "page" && k !== "sort")
                .map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleChangeFilter(k, null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush/80 border border-accent/40 text-xs font-medium text-primary hover:bg-blush transition"
                  >
                    <span className="capitalize">
                      {k === "maxPrice" ? `Under ₹${v}` : `${k}: ${v}`}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-muted hover:text-primary underline ml-1"
              >
                Clear All
              </button>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-muted">
            <p>
              Showing <span className="font-semibold text-ink">{products.length}</span> of{" "}
              <span className="font-semibold text-ink">{total}</span> handcrafted pieces
            </p>
            {loading && (
              <span className="text-primary font-medium animate-pulse">
                Updating...
              </span>
            )}
          </div>

          {products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-accent/25 p-12 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-accent mx-auto" />
              <h3 className="font-heading text-2xl font-bold text-primary">
                No pieces match your filters
              </h3>
              <p className="text-sm text-muted">
                Try clearing a few filters or exploring another category.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-2 px-6 py-2.5 rounded-full bg-primary text-cream text-sm font-medium"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 transition-opacity duration-200 ${
                loading ? "opacity-60" : "opacity-100"
              }`}
            >
              {products.map((product) => (
                <ProductCard
                  key={`${product._id}-${filters.color || filters.material || "default"}`}
                  product={product}
                  activeColor={
                    filters.color ||
                    (filters.material === "Silver" ? "Silver" : undefined)
                  }
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4 flex-wrap">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const p = idx + 1;
                const active = p === page;
                const availableColors = Array.from(
    new Set(
      products.flatMap((p) => [
        p.color,
        ...(p.colorImages?.map((c) => c.color) || []),
      ]).filter(Boolean)
    )
  );

  return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleChangeFilter("page", String(p))}
                    className={`w-10 h-10 rounded-full text-sm font-semibold border transition ${
                      active
                        ? "bg-primary text-cream border-primary"
                        : "bg-white text-ink border-accent/30 hover:border-primary"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[120] lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-80 max-w-[85vw] bg-cream h-full p-5 overflow-y-auto shadow-2xl z-10"
            >
              <FilterSidebar
                filters={filters}
                onChangeFilter={handleChangeFilter}
                onReset={handleReset}
                hideCategory={hideCategory}
                onClose={() => setDrawerOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
