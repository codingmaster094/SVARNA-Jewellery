"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  MapPin,
  LogOut,
  Shield,
  Package,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";
import MegaMenu, { MEGA_CATEGORIES } from "@/components/layout/MegaMenu";

const COLLECTIONS = [
  { name: "Bridal", slug: "bridal" },
  { name: "Festive", slug: "festive" },
  { name: "Daily Wear", slug: "daily-wear" },
  { name: "Minimal Gold", slug: "minimal-gold" },
  { name: "Gift Under Rs 999", slug: "gift-under-999" },
];

const SECONDARY_NAV = [
  { label: "Necklaces", href: "/category/necklaces" },
  { label: "Studs", href: "/category/earrings" },
  { label: "Rings", href: "/category/rings" },
  { label: "Bangles", href: "/category/bangles" },
  { label: "Bracelets", href: "/category/bracelets" },
  { label: "Pendants", href: "/category/pendants" },
  { label: "Collections", href: "/collections" },
  { label: "Offers", href: "/shop?offerOnly=true" },
];

interface Suggestion {
  _id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  categorySlug: string;
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { user, cartCount, setMiniCartOpen, wishlistIds, logout } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const isTransparent = isHome && !scrolled;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const megaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMegaMenu = () => {
    if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    setMegaMenuOpen(true);
  };

  const closeMegaMenuDelayed = () => {
    if (megaTimerRef.current) clearTimeout(megaTimerRef.current);
    megaTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 150);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    const timer = setTimeout(async () => {
      if (q.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await fetch(
          `/api/products?suggest=1&search=${encodeURIComponent(q)}`
        );
        if (res.ok) {
          const json = await res.json();
          setSuggestions(json.data?.suggestions || []);
          setShowSuggestions(true);
        }
      } catch {
        setSuggestions([]);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    setMobileMenuOpen(false);
    const q = searchQuery.trim();
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header
      className={`${isHome ? "fixed top-0 left-0 right-0" : "sticky top-0"} z-[100] w-full ${
        isTransparent ? "bg-transparent text-white" : "bg-white text-[#1a1a1a] shadow-md"
      }`}
    >
      {/* Tier 1: Transparent at top on Home, Solid White on scroll or inner pages */}
      <div className={`w-full ${isTransparent ? "bg-transparent" : "bg-white"}`}>
        <div className="w-full px-4 sm:px-6 lg:px-[60px] h-16 md:h-[72px] flex items-center justify-between gap-4">
        {/* Left: Hamburger (mobile) + Logo */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className={`lg:hidden p-1.5 rounded-lg transition ${
              isTransparent
                ? "text-white hover:bg-white/15"
                : "text-[#1a1a1a] hover:bg-tile"
            }`}
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link href="/" className="flex items-center shrink-0 group">
            <div className="relative w-44 h-14 sm:w-52 sm:h-16">
              <Image
                key={isTransparent ? "logo-white" : "logo-gold"}
                src={
                  isTransparent
                    ? "/images/svarna-logo-white.png?v=4"
                    : "/images/svarna-logo.png?v=4"
                }
                alt="Svarna Jewellery"
                fill
                priority
                unoptimized
                sizes="176px"
                className={`object-contain object-left group-hover:scale-105 transition-transform duration-200 ${
                  isTransparent ? "" : "mix-blend-multiply"
                }`}
              />
            </div>
          </Link>
        </div>

        {/* Center: Navigation Menu (Desktop) */}
        <nav className="hidden lg:flex items-center justify-center gap-5 xl:gap-7 text-[11px] font-medium tracking-[0.08em] uppercase">
          <div
            className="h-full flex items-center"
            onMouseEnter={openMegaMenu}
            onMouseLeave={closeMegaMenuDelayed}
          >
            <button
              type="button"
              onClick={() => setMegaMenuOpen((prev) => !prev)}
              className="flex items-center gap-1 hover:opacity-75 transition py-2"
            >
              <span>Shop Jewellery</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  megaMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {SECONDARY_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:opacity-75 transition whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Hidden search ref placeholder */}
        <div ref={searchRef} className="hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              placeholder="Search Necklaces, Rings, Studs..."
              aria-label="Search jewellery"
              className="w-full pl-5 pr-11 py-2.5 text-sm bg-[#fafafa] border border-[#e0dcd4] rounded-full focus:outline-none focus:border-accent focus:bg-white transition"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#555555] hover:text-black"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-[#e5dfd5] overflow-hidden z-50">
              {suggestions.map((item) => (
                <Link
                  key={item._id}
                  href={`/product/${item.slug}`}
                  onClick={() => setShowSuggestions(false)}
                  className="flex items-center gap-3 p-2.5 hover:bg-cream-band transition"
                >
                  <div className="relative w-10 h-10 rounded-md overflow-hidden bg-tile shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="40px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#1a1a1a] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#1a1a1a] font-bold">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right: Utility Icons */}
        <div className="flex items-center gap-2 sm:gap-5">


          <Link
            href="/account/wishlist"
            prefetch={false}
            aria-label="Wishlist"
            className="relative p-1.5 rounded-full hover:bg-black/10 transition"
          >
            <Heart className="w-5 h-5 stroke-[1.6]" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-semibold">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMiniCartOpen(true)}
            aria-label="Open shopping bag"
            className="relative p-1.5 rounded-full hover:bg-black/10 transition"
          >
            <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-black text-white text-[10px] flex items-center justify-center font-semibold">
                {cartCount}
              </span>
            )}
          </button>

          {/* User / Auth Dropdown */}
          <div ref={profileRef} className="relative">
            {user ? (
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-label="Account menu"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#e0dcd4] bg-white hover:bg-cream-band text-xs font-medium text-[#1a1a1a] transition"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline max-w-[85px] truncate">
                  {user.name.split(" ")[0]}
                </span>
              </button>
            ) : (
              <Link
                href="/login"
                aria-label="Sign in"
                className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-full sm:border sm:border-[#1a1a1a] text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white text-xs font-medium transition"
              >
                <User className="w-4 h-4 stroke-[1.6]" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}

            {profileMenuOpen && user && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-white text-[#1a1a1a] rounded-xl shadow-xl border border-[#e5dfd5] py-2 z-50">
                <div className="px-4 py-2 border-b border-[#f0ece4]">
                  <p className="text-sm font-semibold text-[#1a1a1a] truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-muted truncate">{user.email}</p>
                </div>
                <Link
                  href="/account"
                  prefetch={false}
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-cream-band"
                >
                  <User className="w-4 h-4 text-accent" /> My Profile
                </Link>
                <Link
                  href="/account/orders"
                  prefetch={false}
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-cream-band"
                >
                  <Package className="w-4 h-4 text-accent" /> My Orders
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#1a1a1a] hover:bg-cream-band transition"
                >
                  <MapPin className="w-4 h-4 text-accent" /> Track Order
                </Link>
                <Link
                  href="/account/wishlist"
                  prefetch={false}
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-cream-band"
                >
                  <Heart className="w-4 h-4 text-accent" /> Wishlist
                </Link>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    prefetch={false}
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#1a1a1a] hover:bg-blush/50"
                  >
                    <Shield className="w-4 h-4 text-accent" /> Admin Panel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#c2185b] hover:bg-cream-band text-left"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Mobile Full-Width Search Row (ORRA Mobile Style) */}
      <div className={`md:hidden px-4 pb-3 ${isTransparent ? "bg-transparent" : "bg-white"}`}>
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Jewellery, Rings, Necklaces..."
            aria-label="Search jewellery"
            className={`w-full pl-4 pr-10 py-2 text-sm border rounded-full focus:outline-none focus:border-accent ${
              isTransparent
                ? "bg-white/15 text-white placeholder:text-white/75 border-white/30 backdrop-blur-sm"
                : "bg-[#fafafa] text-[#1a1a1a] placeholder:text-[#888] border-[#e0dcd4]"
            }`}
          />
          <button
            type="submit"
            aria-label="Search"
            className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-2 ${
              isTransparent ? "text-white/85" : "text-[#555555]"
            }`}
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* MegaMenu Dropdown */}
      <MegaMenu
        open={megaMenuOpen}
        onClose={() => setMegaMenuOpen(false)}
        onMouseEnter={openMegaMenu}
        onMouseLeave={closeMegaMenuDelayed}
      />

      {/* Tier 2: Moved into Tier 1 */}
      <div className="hidden">
        <nav className="max-w-[1600px] mx-auto px-6 h-11 flex items-center justify-center gap-7 xl:gap-9 text-[12px] font-medium tracking-[0.08em] uppercase text-white">
          <div
            className="h-full flex items-center"
            onMouseEnter={openMegaMenu}
            onMouseLeave={closeMegaMenuDelayed}
          >
            <button
              type="button"
              onClick={() => setMegaMenuOpen((v) => !v)}
              className="flex items-center gap-1 hover:text-accent transition uppercase tracking-[0.08em]"
            >
              <span>Shop Jewellery</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  megaMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {SECONDARY_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-accent transition whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <MegaMenu
          open={megaMenuOpen}
          onClose={() => setMegaMenuOpen(false)}
          onMouseEnter={openMegaMenu}
          onMouseLeave={closeMegaMenuDelayed}
        />
      </div>

      {/* Mobile Slide-out Drawer (ORRA Black & White Drawer Style) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[120] lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-80 max-w-[88vw] bg-white h-full overflow-y-auto shadow-2xl flex flex-col"
            >
            {/* Drawer Black Header */}
            <div className="bg-black text-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-heading text-2xl font-bold tracking-[0.16em]">
                  SVARNA
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-white/75">
                {user ? `Welcome, ${user.name}` : "Welcome to Svarna Jewellery"}
              </p>
              {!user && (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 rounded-md bg-white text-black text-xs font-semibold text-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 rounded-md border border-white/50 text-white text-xs font-semibold text-center"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>

            {/* White Category Links */}
            <div className="p-5 space-y-5 flex-1">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-muted font-semibold mb-3">
                  Shop By Category
                </p>
                <div className="divide-y divide-[#f0ece4]">
                  {MEGA_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 text-sm font-medium text-[#1a1a1a]"
                    >
                      <span>{cat.name}</span>
                      <ChevronDown className="w-4 h-4 -rotate-90 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-widest text-muted font-semibold mb-2">
                  Collections
                </p>
                <div className="flex flex-wrap gap-2">
                  {COLLECTIONS.map((col) => (
                    <Link
                      key={col.slug}
                      href={`/collections/${col.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-1.5 rounded-full bg-cream-band border border-[#e5dfd5] text-xs font-medium text-[#1a1a1a]"
                    >
                      {col.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Black Utility Links */}
            <div className="bg-black text-white p-5 space-y-2.5 text-sm">
              <Link
                href="/shop?offerOnly=true"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-accent font-medium"
              >
                Special Offers
              </Link>
              <Link
                href="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-white/90"
              >
                Track Order
              </Link>
              <Link
                href="/account/orders"
                prefetch={false}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-white/90"
              >
                My Orders
              </Link>
              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  prefetch={false}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-accent font-semibold"
                >
                  Admin Panel
                </Link>
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="block text-left text-[#ff7b9c] font-medium pt-1"
                >
                  Sign Out
                </button>
              )}
            </div>
          </motion.div>
        </div>
        )}
      </AnimatePresence>
    </header>
  );
}
