import React from "react";
import PolicyPageLayout from "@/components/policies/PolicyPageLayout";

export const metadata = {
  title: "7-Day Return & Exchange Policy | Svarna Jewellery",
  description:
    "Easy 7-day return and exchange policy for Svarna Jewellery orders.",
};

export default function ReturnsPolicyPage() {
  return (
    <PolicyPageLayout
      title="7-Day Return & Exchange Policy"
      subtitle="Shop with complete confidence. We offer hassle-free 7-day returns and exchanges."
      activeHref="/policies/returns"
    >
      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          1. Eligibility for Returns & Exchanges
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Items must be returned within 7 days of delivery.</li>
          <li>
            Jewellery must be unworn, undamaged, and in its original Svarna
            packaging with all tags and certificates intact.
          </li>
          <li>
            Custom-engraved or made-to-order pieces are eligible for exchange or
            store credit only in case of manufacturing defects.
          </li>
        </ul>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          2. How to Initiate a Return
        </h2>
        <p>
          Visit your{" "}
          <span className="font-semibold text-[#1a1a1a]">My Orders</span> page
          or email{" "}
          <span className="font-semibold text-[#1a1a1a]">
            care@svarnajewels.in
          </span>{" "}
          with your order ID. Our team will arrange an insured reverse pickup
          from your doorstep.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          3. Refunds
        </h2>
        <p>
          Once the returned piece passes our quality inspection, refunds are
          processed to your original payment method within 5–7 business days.
        </p>
      </div>
    </PolicyPageLayout>
  );
}
