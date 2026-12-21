"use client";

import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    initial: "M",
    name: "Meera Kapoor",
    city: "Mumbai",
    date: "NOV 2026",
    text: "Wore the Svarna Kundan bridal set for my sangeet and received endless compliments. The finish and detailing look just like heirloom gold!",
  },
  {
    initial: "R",
    name: "Riya Deshmukh",
    city: "Pune",
    date: "OCT 2026",
    text: "The engraved bracelet I gifted my sister arrived in the signature gift box. Truly thoughtful packaging, skin-safe finish, and fast delivery.",
  },
  {
    initial: "A",
    name: "Aishwarya Nair",
    city: "Bengaluru",
    date: "DEC 2026",
    text: "Lightweight jhumkas that I can wear all day at work and festive dinners. My go-to destination for minimal gold-plated jewellery.",
  },
];

export default function TestimonialsAndTrust() {
  return (
    <section className="bg-cream-band py-12 sm:py-16">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a]">
            Hear From Our Customers
          </h2>
          <p className="text-xs sm:text-sm text-muted">
            Trusted by thousands of brides &amp; patrons with 4.9★ Average Rating.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {TESTIMONIALS.map((t, idx) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-xl p-6 border border-[#ebe3d5] shadow-sm hover:shadow-md transition flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="w-4 h-4 fill-[#f2b01e] text-[#f2b01e]"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-muted font-medium">
                    {t.date}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                  &ldquo;{t.text}&rdquo;
                </p>
              </div>

              <div className="border-t border-[#f0eae0] pt-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blush text-[#1a1a1a] font-heading font-bold text-sm flex items-center justify-center shrink-0">
                  {t.initial}
                </div>
                <div>
                  <p className="font-heading text-sm font-bold text-[#1a1a1a]">
                    {t.name}
                  </p>
                  <p className="text-[11px] text-muted">{t.city}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
