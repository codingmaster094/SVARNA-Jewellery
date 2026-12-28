import React from "react";
import Link from "next/link";
import { ShieldCheck, FileText, RotateCcw, Truck } from "lucide-react";

const POLICY_TABS = [
  { href: "/policies/privacy", label: "Privacy Policy", icon: ShieldCheck },
  { href: "/policies/terms", label: "Terms & Conditions", icon: FileText },
  { href: "/policies/returns", label: "Return & Exchange", icon: RotateCcw },
  { href: "/policies/shipping", label: "Shipping & Delivery", icon: Truck },
];

interface PolicyPageLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated?: string;
  activeHref: string;
  children: React.ReactNode;
}

export default function PolicyPageLayout({
  title,
  subtitle,
  lastUpdated = "December 2026",
  activeHref,
  children,
}: PolicyPageLayoutProps) {
  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#1a1a1a]">
      {/* Header Banner */}
      <section className="bg-white border-b border-[#e5dfd5] pt-28 pb-10">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] max-w-5xl mx-auto">
          <p className="text-xs uppercase tracking-[0.2em] text-[#b8892a] font-semibold mb-2">
            Svarna Jewellery Policies
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#1a1a1a]">
            {title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#666] max-w-2xl">
            {subtitle}
          </p>
          <p className="mt-3 text-xs text-[#888]">
            Last updated: {lastUpdated}
          </p>

          {/* Policy Navigation Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {POLICY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.href === activeHref;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition ${
                    isActive
                      ? "bg-[#1a1a1a] text-white border-[#1a1a1a]"
                      : "bg-[#faf8f4] text-[#1a1a1a] border-[#e5dfd5] hover:border-[#b8892a] hover:text-[#b8892a]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Policy Content */}
      <section className="py-12">
        <div className="w-full px-4 sm:px-6 lg:px-[60px] max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl border border-[#e5dfd5] p-6 sm:p-10 shadow-sm space-y-8 text-sm leading-relaxed text-[#333]">
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}
