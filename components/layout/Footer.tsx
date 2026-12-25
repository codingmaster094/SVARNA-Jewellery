"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, Share2, Globe, PlayCircle, MessageCircle } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-black text-white mt-0 pb-20 md:pb-0">
      {/* Top Lead / Newsletter Block (ORRA Style) */}
      <div className="border-b border-white/15">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] py-12 text-center space-y-4">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
            Find Your Perfect Jewellery
          </h2>
          <p className="text-xs sm:text-sm text-white/70 max-w-xl mx-auto">
            Discover timeless designs with personalized guidance and exclusive
            early access to our seasonal collections.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="max-w-md mx-auto pt-2"
          >
            {subscribed ? (
              <p className="text-sm text-accent font-medium py-2">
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
                  className="min-w-0 flex-1 px-4 py-3 rounded-md sm:rounded-r-none bg-transparent border border-white/35 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  className="mt-2 sm:mt-0 px-6 py-3 rounded-md sm:rounded-l-none bg-white text-black font-semibold text-sm hover:bg-blush transition whitespace-nowrap"
                >
                  Join Svarna
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Main 5-Column Footer Grid */}
      <div className="w-full px-4 sm:px-6 lg:px-[60px] py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand Heritage */}
        <div className="space-y-4">
          <div>
            <Link href="/" className="inline-block relative w-44 h-16 sm:w-48 sm:h-16 mb-2">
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
          <h4 className="font-heading text-base font-bold text-white mb-4">
            Shop
          </h4>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li><Link href="/category/rings" className="hover:text-white transition">Rings</Link></li>
            <li><Link href="/category/earrings" className="hover:text-white transition">Studs</Link></li>
            <li><Link href="/category/necklaces" className="hover:text-white transition">Necklaces</Link></li>
            <li><Link href="/category/bangles" className="hover:text-white transition">Bangles &amp; Bracelets</Link></li>
            <li><Link href="/category/bridal-sets" className="hover:text-white transition">Bridal Sets</Link></li>
          </ul>
        </div>

        {/* About Svarna */}
        <div>
          <h4 className="font-heading text-base font-bold text-white mb-4">
            About Svarna
          </h4>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li><Link href="/collections" className="hover:text-white transition">Our Collections</Link></li>
            <li><Link href="/shop" className="hover:text-white transition">All Jewellery</Link></li>
            <li><Link href="/shop?offerOnly=true" className="hover:text-white transition">Special Offers</Link></li>
            <li><Link href="/collections/gifting" className="hover:text-white transition">Gifting Guide</Link></li>
            <li><Link href="/track-order" className="hover:text-white transition">Track Your Order</Link></li>
          </ul>
        </div>

        {/* Customer Service */}
        <div>
          <h4 className="font-heading text-base font-bold text-white mb-4">
            Customer Service
          </h4>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li><Link href="/account" prefetch={false} className="hover:text-white transition">My Account</Link></li>
            <li><Link href="/account/orders" prefetch={false} className="hover:text-white transition">7 Days Return &amp; Exchange</Link></li>
            <li><Link href="/account/wishlist" prefetch={false} className="hover:text-white transition">My Wishlist</Link></li>
            <li><Link href="/cart" className="hover:text-white transition">Shopping Bag</Link></li>
            <li><Link href="/track-order" className="hover:text-white transition">Shipping &amp; Delivery</Link></li>
          </ul>
        </div>

        {/* Contact Us */}
        <div className="space-y-4">
          <h4 className="font-heading text-base font-bold text-white">
            Contact Us
          </h4>
          <div className="space-y-2 text-xs text-white/70">
            <p className="text-white font-semibold text-sm">1800-266-1888</p>
            <p>care@svarnajewels.in</p>
            <p>Mon – Sat, 10:00 AM – 7:00 PM IST</p>
          </div>
          <div className="flex items-center gap-2.5 pt-2">
            <a
              href="mailto:care@svarnajewels.in"
              aria-label="Email Svarna"
              className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white/80 hover:border-white hover:text-white transition"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
            <a
              href="#reels"
              aria-label="Svarna Reels"
              className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white/80 hover:border-white hover:text-white transition"
            >
              <PlayCircle className="w-3.5 h-3.5" />
            </a>
            <a
              href="#top"
              aria-label="Share Svarna"
              className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white/80 hover:border-white hover:text-white transition"
            >
              <Share2 className="w-3.5 h-3.5" />
            </a>
            <a
              href="#top"
              aria-label="Global Store"
              className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white/80 hover:border-white hover:text-white transition"
            >
              <Globe className="w-3.5 h-3.5" />
            </a>
            <a
              href="#top"
              aria-label="Chat Support"
              className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white/80 hover:border-white hover:text-white transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/15">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/55">
          <span>
            &copy; {new Date().getFullYear()} Svarna Jewellery. All Rights Reserved.
          </span>
          <span>100% Certified · Insured Pan-India Delivery · Easy Returns</span>
        </div>
      </div>
    </footer>
  );
}
