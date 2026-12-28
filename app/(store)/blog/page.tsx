"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { BLOG_CATEGORIES, BLOG_POSTS } from "@/lib/blog-data";

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const featuredPost = BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
  const filteredPosts =
    activeCategory === "All"
      ? BLOG_POSTS.filter((p) => p.slug !== featuredPost.slug)
      : BLOG_POSTS.filter((p) => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1a1a1a]">
      {/* Luxury Editorial Hero Banner */}
      <section className="relative pt-28 pb-14 overflow-hidden bg-[#12100c]">
        <img
          src="/images/blog/capsule-wardrobe.jpg"
          alt="The Svarna Journal"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80" />

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-[60px] text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.28em] text-[#d4af37] font-semibold">
            The Svarna Journal
          </p>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold text-white">
            Stories of Craft, Style &amp; Heritage
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto">
            Explore bridal styling inspiration, jewellery care rituals, and
            behind-the-scenes stories from our master artisans.
          </p>

          {/* Category Filter Pills */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-2.5">
            {BLOG_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 rounded-full text-xs font-medium border transition ${
                    isActive
                      ? "bg-gradient-to-r from-[#d4af37] to-[#b8892a] text-black border-[#d4af37] font-semibold shadow-sm"
                      : "bg-white/10 text-white border-white/25 hover:border-[#d4af37] hover:text-[#d4af37] backdrop-blur-sm"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="w-full px-4 sm:px-6 lg:px-[60px] py-12 space-y-12">
        {/* Featured Article (shown on All) */}
        {activeCategory === "All" && featuredPost && (
          <Link
            href={`/blog/${featuredPost.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-[#e5dfd5] hover:border-[#b8892a]/60 overflow-hidden shadow-sm hover:shadow-lg transition duration-300"
          >
            <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto lg:min-h-[380px] bg-[#f2ede4] overflow-hidden">
              <img
                src={featuredPost.image}
                alt={featuredPost.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-white/95 text-[#b8892a] text-[11px] font-semibold uppercase tracking-wider shadow-sm">
                Featured · {featuredPost.category}
              </span>
            </div>
            <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4">
              <div className="flex items-center gap-4 text-xs text-[#777]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#b8892a]" />
                  {featuredPost.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#b8892a]" />
                  {featuredPost.readTime}
                </span>
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#1a1a1a] group-hover:text-[#b8892a] transition leading-snug">
                {featuredPost.title}
              </h2>
              <p className="text-sm text-[#555] leading-relaxed">
                {featuredPost.excerpt}
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider group-hover:bg-[#b8892a] transition">
                  Read Full Story <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl border border-[#e5dfd5] hover:border-[#b8892a]/60 overflow-hidden shadow-sm hover:shadow-lg transition duration-300 flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#f2ede4] overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#b8892a] text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                  {post.category}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 text-[11px] text-[#888]">
                    <span>{post.date}</span>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#1a1a1a] group-hover:text-[#b8892a] transition line-clamp-2 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[#666] leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1a1a1a] group-hover:text-[#b8892a] transition pt-2">
                  Read More <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
