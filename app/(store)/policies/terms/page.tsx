import React from "react";
import PolicyPageLayout from "@/components/policies/PolicyPageLayout";

export const metadata = {
  title: "Terms & Conditions | Svarna Jewellery",
  description:
    "Terms and conditions governing purchases and use of the Svarna Jewellery website.",
};

export default function TermsPage() {
  return (
    <PolicyPageLayout
      title="Terms & Conditions"
      subtitle="Please review the terms that govern your use of Svarna Jewellery and our online store."
      activeHref="/policies/terms"
    >
      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          1. Product Craftsmanship & Pricing
        </h2>
        <p>
          Every Svarna Jewellery piece is handcrafted with attention to detail.
          Slight variations in weight, finish, or stone placement are natural
          hallmarks of artisanal jewellery. All prices are listed in INR (₹) and
          include applicable taxes unless stated otherwise.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          2. Orders & Customizations
        </h2>
        <p>
          Orders with personalized engraving or custom sizing are crafted
          specifically for you. Once production begins on customized pieces,
          cancellations or modifications may not be possible.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          3. Intellectual Property
        </h2>
        <p>
          All designs, logos, photographs, and content on this website belong to
          Svarna Jewellery and may not be reproduced or distributed without prior
          written permission.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          4. Governing Law
        </h2>
        <p>
          These terms are governed by the laws of India, and any disputes shall
          be subject to the jurisdiction of Indian courts.
        </p>
      </div>
    </PolicyPageLayout>
  );
}
