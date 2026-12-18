"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ShieldCheck, Globe, Share2, PlayCircle } from "lucide-react";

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
    <footer className="bg-primary text-cream/90 border-t border-accent/40 mt-16 pb-20 md:pb-0">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h3 className="font-heading text-3xl font-bold tracking-[0.15em] text-white">
              SVARNA
            </h3>
            <p className="font-script text-xl text-accent mt-0.5">
              Jewellery that tells your story
            </p>
          </div>
          <p className="text-sm text-cream/75 leading-relaxed max-w-sm">
            Handcrafted women&apos;s jewellery celebrating Indian heritage and
            modern minimalism. From timeless bridal sets to everyday minimal gold.
          </p>

          {/* Newsletter */}
          <form onSubmit={handleSubscribe} className="pt-2 max-w-sm">
            <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
              Join the Svarna Circle
            </p>
            {subscribed ? (
              <p className="text-sm text-accent font-medium">
                ✨ Welcome! Check your inbox for an exclusive 10% off code.
              </p>
            ) : (
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="min-w-0 flex-1 px-4 py-2.5 rounded-full bg-white/10 border border-accent/40 text-sm text-white placeholder:text-cream/50 focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="px-5 py-2.5 rounded-full bg-accent text-primary font-semibold text-sm hover:bg-accent-light transition"
                >
                  Join
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-heading text-lg font-semibold text-white mb-4">
            Categories
          </h4>
          <ul className="space-y-2.5 text-sm text-cream/75">
            <li><Link href="/category/necklaces" className="hover:text-accent transition">Necklaces</Link></li>
            <li><Link href="/category/earrings" className="hover:text-accent transition">Earrings</Link></li>
            <li><Link href="/category/rings" className="hover:text-accent transition">Rings</Link></li>
            <li><Link href="/category/bangles" className="hover:text-accent transition">Bangles &amp; Kadas</Link></li>
            <li><Link href="/category/bridal-sets" className="hover:text-accent transition">Bridal Sets</Link></li>
            <li><Link href="/category/gifting" className="hover:text-accent transition">Gifting</Link></li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-heading text-lg font-semibold text-white mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm text-cream/75">
            <li><Link href="/shop" className="hover:text-accent transition">All Jewellery</Link></li>
            <li><Link href="/collections" className="hover:text-accent transition">Collections</Link></li>
            <li><Link href="/shop?offerOnly=true" className="hover:text-accent transition">Special Offers</Link></li>
            <li><Link href="/track-order" className="hover:text-accent transition">Track Your Order</Link></li>
            <li><Link href="/account" className="hover:text-accent transition">My Account</Link></li>
          </ul>
        </div>

        {/* Support & Policies */}
        <div>
          <h4 className="font-heading text-lg font-semibold text-white mb-4">
            Customer Care
          </h4>
          <ul className="space-y-2.5 text-sm text-cream/75">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-accent" />
              <span>care@svarnajewels.in</span>
            </li>
            <li>Mon – Sat, 10 AM – 7 PM IST</li>
            <li><Link href="/track-order" className="hover:text-accent transition">Shipping &amp; Delivery</Link></li>
            <li><Link href="/shop" className="hover:text-accent transition">7-Day Easy Returns</Link></li>
            <li><Link href="/shop" className="hover:text-accent transition">Jewellery Care Guide</Link></li>
          </ul>

          <div className="flex items-center gap-3 mt-5">
            <a href="#instagram" aria-label="Instagram" className="p-2 rounded-full bg-white/10 hover:bg-accent hover:text-primary transition">
              <Share2 className="w-4 h-4" />
            </a>
            <a href="#facebook" aria-label="Website" className="p-2 rounded-full bg-white/10 hover:bg-accent hover:text-primary transition">
              <Globe className="w-4 h-4" />
            </a>
            <a href="#youtube" aria-label="YouTube" className="p-2 rounded-full bg-white/10 hover:bg-accent hover:text-primary transition">
              <PlayCircle className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-primary-dark/60">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px] py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream/70">
          <p>© {new Date().getFullYear()} Svarna Jewellery. All rights reserved.</p>
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <span className="inline-flex items-center gap-1 text-accent">
              <ShieldCheck className="w-4 h-4" /> 100% Secure Payments
            </span>
            <span className="px-2 py-0.5 rounded bg-white/10">UPI</span>
            <span className="px-2 py-0.5 rounded bg-white/10">Cards</span>
            <span className="px-2 py-0.5 rounded bg-white/10">Razorpay</span>
            <span className="px-2 py-0.5 rounded bg-white/10">COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
