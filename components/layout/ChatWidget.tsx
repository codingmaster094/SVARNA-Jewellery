"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

interface ChatProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  mrp: number;
  image: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  products?: ChatProduct[];
}

const QUICK_PROMPTS = [
  "Rose Gold Rings under 20000",
  "Show Diamond Necklaces",
  "Track my order",
  "Today's offers",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Namaste! Welcome to **Svarna Jewellery**. Ask me to find Rings, Necklaces, Studs, Bangles, or track your order.",
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const json = await res.json();
      const replyText =
        json?.data?.reply ||
        "Sorry, I couldn't process that right now. Please try again.";
      const products: ChatProduct[] = json?.data?.products || [];

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: replyText,
          products,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Network error. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Svarna Jewellery Assistant"
        className="fixed bottom-34 md:bottom-20 right-5 z-40 w-12 h-12 rounded-full bg-[#1c1614] text-[#d4af37] shadow-xl border border-[#d4af37]/40 hover:scale-105 transition-transform flex items-center justify-center"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>

      {/* Chat Drawer */}
      {open && (
        <div className="fixed bottom-20 md:bottom-36 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[390px] max-h-[560px] flex flex-col rounded-3xl overflow-hidden bg-[#1c1614]/95 backdrop-blur-xl text-white shadow-2xl border border-[#d4af37]/35">
          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-[#14100e] via-[#1f1815] to-[#14100e] border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative w-8 h-8 rounded-full bg-white/10 border border-[#d4af37]/40 overflow-hidden shrink-0">
                <Image
                  src="/images/svarna-emblem.png"
                  alt="Svarna Concierge"
                  fill
                  sizes="32px"
                  className="object-contain p-1 brightness-0 invert"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Svarna Concierge
                </p>
                <p className="text-[11px] text-[#d4af37]">
                  Jewellery &amp; Order Assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1 rounded-lg text-white/60 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            data-lenis-prevent
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#1c1614]"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#d4af37] text-[#1c1614] font-medium"
                      : "bg-white/10 text-white/90"
                  }`}
                >
                  {m.text.replace(/\*\*/g, "")}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 flex flex-col gap-1.5 w-full">
                    {m.products.map((p) => (
                      <Link
                        key={p._id}
                        href={`/product/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="group flex items-center gap-2.5 p-1.5 rounded-xl bg-white text-[#1a1a1a] border border-white/15 hover:border-[#d4af37] transition"
                      >
                        <div className="relative w-12 h-12 rounded-lg bg-[#f8f7f5] shrink-0 overflow-hidden">
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            sizes="48px"
                            className="object-contain p-1 mix-blend-multiply"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-medium line-clamp-1">
                            {p.name}
                          </p>
                          <p className="text-xs font-bold text-[#1a1a1a]">
                            ₹{p.price.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#d4af37] animate-pulse">
                Searching Svarna collection...
              </div>
            )}
          </div>

          {/* Quick Prompts (wrapped, no horizontal scrollbar) */}
          <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap gap-1.5 bg-[#14100e]/80">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-3 py-1 rounded-full bg-white/8 hover:bg-[#d4af37] hover:text-[#1c1614] border border-white/10 text-[11px] text-white/90 transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-[#14100e] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rings, gold, or order ID..."
              className="flex-1 bg-white/10 text-white placeholder:text-white/45 text-xs px-3.5 py-2.5 rounded-full focus:outline-none focus:ring-1 focus:ring-[#d4af37]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#d4af37] text-[#1c1614] flex items-center justify-center disabled:opacity-50 hover:opacity-90 transition shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
