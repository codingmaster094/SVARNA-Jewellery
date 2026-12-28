"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Share2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const TRUST_PILLARS = [
  { icon: ShieldCheck, label: "100% Certified Jewellery" },
  { icon: Truck, label: "Insured Pan-India Delivery" },
  { icon: RotateCcw, label: "7-Day Easy Returns" },
  { icon: Sparkles, label: "Handcrafted Luxury" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "https://svarnajewels.in";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Svarna Jewellery", url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#0b0a08] text-white mt-0 pb-20 md:pb-0 border-t border-[#d4af37]/25">
      {/* Luxury Trust Strip */}
      <div className="border-b border-white/10 bg-[#12100c]">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] py-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center sm:justify-start gap-2.5 text-xs text-white/85"
              >
                <span className="w-8 h-8 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 flex items-center justify-center text-[#d4af37] shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="font-medium tracking-wide">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Lead / Newsletter Block */}
      <div className="border-b border-white/10">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] py-12 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#d4af37] font-semibold">
            The Svarna Circle
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
            Find Your Perfect Jewellery
          </h2>
          <p className="text-xs sm:text-sm text-white/70 max-w-xl mx-auto">
            Discover timeless designs with personalized guidance and exclusive
            early access to our seasonal collections.
          </p>

          <form onSubmit={handleSubscribe} className="max-w-md mx-auto pt-2">
            {subscribed ? (
              <p className="text-sm text-[#d4af37] font-medium py-2">
                Thank you! Check your inbox for your exclusive 10% off welcome code.
              </p>
            ) : (
              <div className="flex flex-col sm:flex-row items-stretch">
                <input
                  type="email"
                  required
                  aria-label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="min-w-0 flex-1 px-4 py-3 rounded-md sm:rounded-r-none bg-white/5 border border-white/25 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#d4af37]"
                />
                <button
                  type="submit"
                  className="mt-2 sm:mt-0 px-6 py-3 rounded-md sm:rounded-l-none bg-gradient-to-r from-[#d4af37] to-[#b8892a] text-black font-semibold text-sm hover:brightness-110 transition whitespace-nowrap"
                >
                  Join Svarna
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Main 5-Column Footer Grid */}
      <div className="w-full px-4 sm:px-6 lg:px-[60px] py-12 grid grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
        {/* Brand Heritage */}
        <div className="col-span-2 lg:col-span-1 space-y-4">
          <div>
            <Link
              href="/"
              className="inline-block relative w-44 h-16 sm:w-48 sm:h-16 mb-2"
            >
              <Image
                src="/images/svarna-logo-white.png?v=2"
                alt="Svarna Jewellery"
                fill
                unoptimized
                sizes="288px"
                className="object-contain object-left"
              />
            </Link>
          </div>
          <p className="text-xs text-white/65 leading-relaxed">
            Handcrafted women&apos;s jewellery celebrating Indian heritage and
            modern minimalism. From timeless bridal sets to everyday elegance.
          </p>
        </div>

        {/* Shop */}
        <div>
          <h4 className="font-heading text-sm uppercase tracking-wider font-bold text-[#d4af37] mb-4">
            Shop
          </h4>
          <ul className="space-y-2.5 text-xs text-white/75">
            <li><Link href="/category/rings" className="hover:text-[#d4af37] transition">Rings</Link></li>
            <li><Link href="/category/earrings" className="hover:text-[#d4af37] transition">Studs &amp; Earrings</Link></li>
            <li><Link href="/category/necklaces" className="hover:text-[#d4af37] transition">Necklaces</Link></li>
            <li><Link href="/category/bangles" className="hover:text-[#d4af37] transition">Bangles &amp; Bracelets</Link></li>
            <li><Link href="/category/pendants" className="hover:text-[#d4af37] transition">Pendants</Link></li>
            <li><Link href="/category/bridal-sets" className="hover:text-[#d4af37] transition">Bridal Sets</Link></li>
          </ul>
        </div>

        {/* About Svarna */}
        <div>
          <h4 className="font-heading text-sm uppercase tracking-wider font-bold text-[#d4af37] mb-4">
            About Svarna
          </h4>
          <ul className="space-y-2.5 text-xs text-white/75">
            <li><Link href="/collections" className="hover:text-[#d4af37] transition">Our Collections</Link></li>
            <li><Link href="/shop" className="hover:text-[#d4af37] transition">All Jewellery</Link></li>
            <li><Link href="/shop?offerOnly=true" className="hover:text-[#d4af37] transition">Special Offers</Link></li>
            <li><Link href="/collections/gifting" className="hover:text-[#d4af37] transition">Gifting Guide</Link></li>
            <li><Link href="/blog" className="hover:text-[#d4af37] transition">Blogs</Link></li>
            <li><Link href="/track-order" className="hover:text-[#d4af37] transition">Track Your Order</Link></li>
          </ul>
        </div>

        {/* Customer Service & Policies */}
        <div>
          <h4 className="font-heading text-sm uppercase tracking-wider font-bold text-[#d4af37] mb-4">
            Policies &amp; Care
          </h4>
          <ul className="space-y-2.5 text-xs text-white/75">
            <li><Link href="/account" prefetch={false} className="hover:text-[#d4af37] transition">My Account</Link></li>
            <li><Link href="/account/wishlist" prefetch={false} className="hover:text-[#d4af37] transition">My Wishlist</Link></li>
            <li><Link href="/policies/returns" className="hover:text-[#d4af37] transition">7-Day Return &amp; Exchange</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-[#d4af37] transition">Shipping &amp; Delivery</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-[#d4af37] transition">Privacy Policy</Link></li>
            <li><Link href="/policies/terms" className="hover:text-[#d4af37] transition">Terms &amp; Conditions</Link></li>
          </ul>
        </div>

        {/* Contact Us */}
        <div className="space-y-4">
          <h4 className="font-heading text-sm uppercase tracking-wider font-bold text-[#d4af37]">
            Contact Us
          </h4>
          <div className="space-y-2 text-xs text-white/75">
            <p className="text-white font-semibold text-sm">1800-266-1888</p>
            <p>care@svarnajewels.in</p>
            <p>Mon – Sat, 10:00 AM – 7:00 PM IST</p>
          </div>
          <div className="flex items-center gap-2.5 pt-2">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Follow on Instagram"
              className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center text-white/80 hover:border-[#d4af37] hover:text-[#d4af37] transition"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              title="Subscribe on YouTube"
              className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center text-white/80 hover:border-[#d4af37] hover:text-[#d4af37] transition"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                <path d="m10 15 5-3-5-3v6Z" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="Connect on LinkedIn"
              className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center text-white/80 hover:border-[#d4af37] hover:text-[#d4af37] transition"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
            <a
              href="mailto:care@svarnajewels.in"
              aria-label="Email Svarna"
              title="Email Us"
              className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center text-white/80 hover:border-[#d4af37] hover:text-[#d4af37] transition"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share Svarna"
              title={copied ? "Link Copied!" : "Share Website"}
              className="w-8 h-8 rounded-full border border-white/25 flex items-center justify-center text-white/80 hover:border-[#d4af37] hover:text-[#d4af37] transition"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
          {copied && (
            <p className="text-[11px] text-[#d4af37]">Website link copied!</p>
          )}
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10 bg-black/50">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <span>
            &copy; {new Date().getFullYear()} Svarna Jewellery. All Rights Reserved.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3 text-white/55">
            <Link href="/policies/privacy" className="hover:text-[#d4af37] transition">Privacy Policy</Link>
            <span>·</span>
            <Link href="/policies/terms" className="hover:text-[#d4af37] transition">Terms &amp; Conditions</Link>
            <span>·</span>
            <Link href="/policies/returns" className="hover:text-[#d4af37] transition">Returns</Link>
            <span>·</span>
            <Link href="/policies/shipping" className="hover:text-[#d4af37] transition">Shipping</Link>
          </div>
          <span>
            Developed By:{" "}
            <span className="text-[#d4af37] font-semibold">Dipak Gawale</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
