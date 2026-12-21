"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid, Heart, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, setMiniCartOpen } = useStore();

  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/shop", label: "Shop", icon: Grid },
    { href: "/account/wishlist", label: "Wishlist", icon: Heart },
    { href: "/account", label: "Account", icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-accent/25 px-2 py-1.5 flex items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={item.href.startsWith("/account") ? false : undefined}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium ${
              active ? "text-primary" : "text-muted"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => setMiniCartOpen(true)}
        className="relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium text-muted"
      >
        <ShoppingBag className="w-5 h-5" />
        <span>Bag</span>
        {cartCount > 0 && (
          <span className="absolute top-0 right-2 min-w-4 h-4 px-1 rounded-full bg-primary text-white text-[10px] flex items-center justify-center">
            {cartCount}
          </span>
        )}
      </button>
    </nav>
  );
}
