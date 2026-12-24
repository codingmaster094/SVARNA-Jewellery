import React from "react";
import { StoreProvider } from "@/components/providers/StoreProvider";
import LenisProvider from "@/components/providers/LenisProvider";
import Header from "@/components/layout/Header";
import MiniCartDrawer from "@/components/layout/MiniCartDrawer";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import BackToTop from "@/components/layout/BackToTop";
import ChatWidget from "@/components/layout/ChatWidget";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreProvider>
      <LenisProvider>
        <Header />
        <MiniCartDrawer />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileBottomNav />
        <BackToTop />
        <ChatWidget />
      </LenisProvider>
    </StoreProvider>
  );
}
