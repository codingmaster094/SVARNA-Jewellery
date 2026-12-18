"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  Sparkles,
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
  const { user, cartCount, setMiniCartOpen, wishlistIds, logout } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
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
    <header className="sticky top-0 z-50 w-full">
      {/* Announcement Bar */}
      <div className="bg-primary text-cream text-xs py-2 px-4 text-center tracking-wide border-b border-accent/30">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          <span>
            Free shipping above ₹999 &nbsp;|&nbsp; Use{" "}
            <strong className="text-accent font-semibold">WELCOME10</strong> for
            10% off your first order
          </span>
        </span>
      </div>

      {/* Main Navbar */}
      <div
        className={`relative transition-all duration-300 border-b border-accent/20 ${
          scrolled
            ? "bg-cream/95 backdrop-blur-md shadow-md"
            : "bg-cream/90 backdrop-blur-sm"
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] h-18 md:h-24 flex items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 rounded-lg text-primary hover:bg-blush transition"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0 group">
            <div className="relative w-28 h-12 sm:w-40 sm:h-16 md:w-52 md:h-22 overflow-hidden">
              <Image
                src="/images/svarna-logo.png"
                alt="Svarna Jewellery"
                fill
                priority
                sizes="220px"
                className="object-contain mix-blend-multiply scale-[1.85] group-hover:scale-[1.92] transition-transform duration-200"
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-ink">
            <div
              className="py-3"
              onMouseEnter={openMegaMenu}
              onMouseLeave={closeMegaMenuDelayed}
            >
              <button
                type="button"
                onClick={() => setMegaMenuOpen((v) => !v)}
                className="flex items-center gap-1 py-2 hover:text-primary transition"
              >
                <span>Shop Jewellery</span>
                <ChevronDown
                  className={`w-4 h-4 text-accent transition-transform duration-200 ${
                    megaMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            <Link href="/collections" className="hover:text-primary transition">
              Collections
            </Link>
            <Link
              href="/shop?offerOnly=true"
              className="text-sale font-semibold hover:opacity-80 transition"
            >
              Offers
            </Link>
            <Link href="/track-order" className="hover:text-primary transition">
              Track Order
            </Link>
          </nav>

          {/* Search Bar */}
          <div ref={searchRef} className="relative flex-1 max-w-xs hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder="Search necklaces, jhumkas, rings..."
                aria-label="Search jewellery"
                className="w-full pl-9 pr-4 py-2 text-sm bg-white/90 border border-accent/35 rounded-full focus:outline-none focus:border-primary transition"
              />
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-accent/30 overflow-hidden z-50">
                {suggestions.map((item) => (
                  <Link
                    key={item._id}
                    href={`/product/${item.slug}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 p-2.5 hover:bg-cream transition"
                  >
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-blush shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-primary font-semibold">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="md:hidden p-2 rounded-full hover:bg-blush text-ink hover:text-primary transition"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/account/wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-full hover:bg-blush text-ink hover:text-primary transition hidden sm:inline-flex"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-sale text-white text-[10px] flex items-center justify-center font-semibold">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative p-2 rounded-full hover:bg-blush text-ink hover:text-primary transition"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-primary text-cream text-[10px] flex items-center justify-center font-semibold">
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
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-accent/40 bg-white hover:bg-blush text-sm font-medium text-primary transition"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-cream text-xs sm:text-sm font-medium hover:bg-primary-dark transition"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}

              {profileMenuOpen && user && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-accent/30 py-2 z-50">
                  <div className="px-4 py-2 border-b border-accent/15">
                    <p className="text-sm font-semibold text-primary truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-cream"
                  >
                    <User className="w-4 h-4 text-accent" /> My Profile
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-cream"
                  >
                    <Package className="w-4 h-4 text-accent" /> My Orders
                  </Link>
                  <Link
                    href="/account/wishlist"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-cream"
                  >
                    <Heart className="w-4 h-4 text-accent" /> Wishlist
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-primary hover:bg-blush"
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
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-sale hover:bg-cream text-left"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 pb-3 bg-cream/95 border-t border-accent/15">
            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setMobileSearchOpen(false);
              }}
              className="relative"
            >
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search necklaces, jhumkas, rings..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-accent/40 rounded-full focus:outline-none focus:border-primary"
              />
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            </form>
          </div>
        )}

        <MegaMenu
          open={megaMenuOpen}
          onClose={() => setMegaMenuOpen(false)}
          onMouseEnter={openMegaMenu}
          onMouseLeave={closeMegaMenuDelayed}
        />
      </div>

      {/* Mobile Slide-out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-cream h-full p-5 overflow-y-auto shadow-2xl flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-accent/25 pb-3">
              <span className="font-heading text-2xl font-bold tracking-widest text-primary">
                SVARNA
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-lg hover:bg-blush"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jewellery..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-accent/35 rounded-full"
              />
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            <div>
              <p className="text-xs uppercase tracking-widest text-muted font-semibold mb-2">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-2">
                {MEGA_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-accent/20 text-xs font-semibold text-ink hover:border-primary"
                  >
                    <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-blush shrink-0">
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </div>
                    <span className="truncate">{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-muted font-semibold mb-2">
                Collections
              </p>
              <div className="flex flex-col gap-1.5">
                {COLLECTIONS.map((col) => (
                  <Link
                    key={col.slug}
                    href={`/collections/${col.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg hover:bg-blush text-sm font-medium"
                  >
                    {col.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-accent/20 pt-3 flex flex-col gap-2 text-sm font-medium">
              <Link href="/shop?offerOnly=true" onClick={() => setMobileMenuOpen(false)} className="text-sale">
                Special Offers
              </Link>
              <Link href="/track-order" onClick={() => setMobileMenuOpen(false)}>
                Track Order
              </Link>
              {user?.role === "admin" && (
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="text-primary font-semibold">
                  Admin Panel
                </Link>
              )}
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="text-left text-sale font-semibold"
                >
                  Sign Out
                </button>
              ) : (
                <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-primary font-semibold">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
