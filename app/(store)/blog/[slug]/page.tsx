import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog-data";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1a1a1a] pt-28 pb-16">
      <div className="w-full px-4 sm:px-6 lg:px-[60px] space-y-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b8892a] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Article Column */}
          <article className="lg:col-span-8 space-y-8">
            <header className="space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#b8892a]/10 text-[#b8892a] text-xs font-semibold uppercase tracking-wider">
                {post.category}
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1a1a1a] leading-tight">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-5 text-xs text-[#777] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#b8892a]" />
                  {post.author}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#b8892a]" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#b8892a]" />
                  {post.readTime}
                </span>
              </div>
            </header>

            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#e5dfd5] bg-[#f2ede4] shadow-sm">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-white rounded-2xl border border-[#e5dfd5] p-6 sm:p-10 space-y-6 text-sm sm:text-base leading-relaxed text-[#333] shadow-sm">
              <p className="font-medium text-[#1a1a1a] text-base sm:text-lg leading-relaxed border-l-2 border-[#b8892a] pl-4">
                {post.excerpt}
              </p>
              <hr className="border-[#f0ece4]" />
              {post.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </article>

          {/* Sticky Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="bg-white rounded-2xl border border-[#e5dfd5] p-6 space-y-4 shadow-sm">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#b8892a] font-semibold">
                More from The Svarna Journal
              </p>
              <div className="space-y-4">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/blog/${item.slug}`}
                    className="group flex gap-3.5 items-center p-2 -mx-2 rounded-xl hover:bg-[#faf8f4] transition"
                  >
                    <div className="w-20 h-14 rounded-lg overflow-hidden bg-[#f2ede4] shrink-0 border border-[#e5dfd5]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#b8892a]">
                        {item.category} · {item.readTime}
                      </span>
                      <h3 className="font-heading text-sm font-bold text-[#1a1a1a] group-hover:text-[#b8892a] transition line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-[#12100c] text-white rounded-2xl p-6 space-y-3 border border-[#d4af37]/30">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#d4af37] font-semibold">
                Svarna Signature
              </p>
              <h3 className="font-heading text-xl font-bold">
                Explore Handcrafted Pieces
              </h3>
              <p className="text-xs text-white/75 leading-relaxed">
                Discover timeless necklaces, studs, rings, bangles, bracelets,
                and pendants crafted for everyday elegance.
              </p>
              <Link
                href="/shop"
                className="inline-block mt-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#b8892a] text-black text-xs font-semibold uppercase tracking-wider hover:brightness-110 transition"
              >
                Shop Collection
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
