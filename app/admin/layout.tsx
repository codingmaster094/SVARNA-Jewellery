import React from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Gem,
  FolderTree,
  Percent,
  Package,
  Image as ImageIcon,
  Users,
  ArrowLeft,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/login?redirect=/admin");
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products & Variants", icon: Gem },
    { href: "/admin/orders", label: "Orders & Returns", icon: Package },
    { href: "/admin/categories", label: "Categories & Collections", icon: FolderTree },
    { href: "/admin/offers", label: "Offers & Coupons", icon: Percent },
    { href: "/admin/banners", label: "Banners & Reels", icon: ImageIcon },
    { href: "/admin/users", label: "Users & Passwords", icon: Users },
  ];

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex flex-col md:flex-row bg-cream">
      <aside className="w-full md:w-64 md:h-screen md:overflow-y-auto bg-primary text-cream shrink-0 p-5 flex flex-col justify-between border-r border-accent/30">
        <div className="space-y-6">
          <div className="border-b border-white/15 pb-4 flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-xl bg-cream p-1 shrink-0">
              <Image
                src="/images/svarna-icon.png"
                alt="Svarna"
                fill
                sizes="40px"
                className="object-contain p-1"
              />
            </div>
            <div>
              <p className="font-heading text-2xl font-bold tracking-[0.14em] text-white leading-none">
                SVARNA
              </p>
              <p className="text-[10px] uppercase tracking-widest text-accent mt-1">
                Admin Atelier
              </p>
            </div>
          </div>

          <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-2 md:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-cream/90 hover:bg-white/10 hover:text-white transition whitespace-nowrap md:whitespace-normal leading-snug"
                >
                  <Icon className="w-5 h-5 text-accent shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <Link
          href="/"
          className="hidden md:flex items-center gap-2 text-xs text-cream/80 hover:text-accent pt-6 border-t border-white/15"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Storefront
        </Link>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 md:h-screen md:overflow-hidden">
        {/* Top Admin Bar */}
        <header className="shrink-0 bg-white/90 backdrop-blur-md border-b border-accent/25 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted min-w-0">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
            <span className="truncate">
              Signed in as <strong className="text-primary">{user.name}</strong>{" "}
              <span className="hidden sm:inline">({user.email})</span>
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full border border-accent/40 text-xs font-semibold text-primary hover:bg-blush transition whitespace-nowrap shrink-0"
          >
            View Live Store <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 overflow-y-auto overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
