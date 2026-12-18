import React from "react";
import { StoreProvider } from "@/components/providers/StoreProvider";
import Header from "@/components/layout/Header";
import MiniCartDrawer from "@/components/layout/MiniCartDrawer";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StoreProvider>
      <Header />
      <MiniCartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
    </StoreProvider>
  );
}
