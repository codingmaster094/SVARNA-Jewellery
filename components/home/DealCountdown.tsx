"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export interface DealProps {
  _id?: string;
  title: string;
  badgeText: string;
  endDate: string;
  product?: {
    name: string;
    slug: string;
    image: string;
    price: number;
    mrp: number;
  } | null;
}

export default function DealCountdown({
  deals,
}: {
  deals: DealProps[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentDeal = deals[activeIdx] || deals[0] || null;
  const [timeLeft, setTimeLeft] = useState({ h: 8, m: 42, s: 15 });

  useEffect(() => {
    const target = currentDeal?.endDate
      ? new Date(currentDeal.endDate).getTime()
      : Date.now() + 9 * 3600 * 1000;

    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setTimeLeft({ h, m, s });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [currentDeal?.endDate]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-[60px]">
      <div
        className="group relative overflow-hidden rounded-3xl border border-[#b8860b]/50 p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center shadow-xl"
        style={{
          background:
            "linear-gradient(135deg, #f7e4a3 0%, #d4af37 28%, #fff3c4 52%, #c9972c 76%, #f5de93 100%)",
        }}
      >
        {/* Diagonal shine sweep on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent -skew-x-25 group-hover:translate-x-[350%] transition-transform duration-1000 ease-out"
        />
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sale text-white text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              {currentDeal?.badgeText || "DEAL OF THE DAY"}
            </span>

            {deals.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous deal"
                  onClick={() =>
                    setActiveIdx((i) => (i - 1 + deals.length) % deals.length)
                  }
                  className="p-1.5 rounded-full bg-white border border-accent/40 text-primary hover:bg-blush transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-primary px-1">
                  {activeIdx + 1} / {deals.length}
                </span>
                <button
                  type="button"
                  aria-label="Next deal"
                  onClick={() => setActiveIdx((i) => (i + 1) % deals.length)}
                  className="p-1.5 rounded-full bg-white border border-accent/40 text-primary hover:bg-blush transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
            {currentDeal?.title || "24-Hour Bridal & Festive Spotlight"}
          </h2>
          <p className="text-sm text-muted max-w-md">
            Handpicked heirloom design at an exclusive limited-time price.
            Free signature gift box included today.
          </p>

          {/* Timer */}
          <div className="flex items-center gap-3 pt-1">
            <Clock className="w-5 h-5 text-primary" />
            <div className="flex items-center gap-2 font-heading text-2xl font-bold text-primary">
              <span className="px-3 py-1.5 rounded-xl bg-white border border-accent/35">
                {pad(timeLeft.h)}h
              </span>
              <span>:</span>
              <span className="px-3 py-1.5 rounded-xl bg-white border border-accent/35">
                {pad(timeLeft.m)}m
              </span>
              <span>:</span>
              <span className="px-3 py-1.5 rounded-xl bg-white border border-accent/35">
                {pad(timeLeft.s)}s
              </span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href={
                currentDeal?.product?.slug
                  ? `/product/${currentDeal.product.slug}`
                  : "/shop?offerOnly=true"
              }
              className="inline-block px-7 py-3 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
            >
              Claim This Offer
            </Link>
          </div>
        </div>

        {currentDeal?.product && (
          <Link
            href={`/product/${currentDeal.product.slug}`}
            className="bg-white rounded-2xl p-4 border border-accent/30 flex items-center gap-5 hover:shadow-lg transition"
          >
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-xl overflow-hidden bg-blush shrink-0">
              <Image
                src={currentDeal.product.image}
                alt={currentDeal.product.name}
                fill
                sizes="150px"
                className="object-cover"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-wider text-accent font-semibold">
                Featured Deal
              </p>
              <h3 className="font-heading text-2xl font-bold text-primary">
                {currentDeal.product.name}
              </h3>
              <div className="flex items-baseline gap-2.5">
                <span className="text-xl font-bold text-primary">
                  {formatPrice(currentDeal.product.price)}
                </span>
                {currentDeal.product.mrp > currentDeal.product.price && (
                  <span className="text-sm text-muted line-through">
                    {formatPrice(currentDeal.product.mrp)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        )}
      </div>
    </section>
  );
}
