import React from "react";
import PolicyPageLayout from "@/components/policies/PolicyPageLayout";

export const metadata = {
  title: "Shipping & Delivery Policy | Svarna Jewellery",
  description:
    "Insured pan-India shipping and delivery timelines for Svarna Jewellery.",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPageLayout
      title="Shipping & Delivery Policy"
      subtitle="Every Svarna Jewellery order is 100% insured in transit and delivered safely to your doorstep."
      activeHref="/policies/shipping"
    >
      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          1. Dispatch & Delivery Timelines
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Ready-to-ship designs are dispatched within 24–48 hours of order
            confirmation.
          </li>
          <li>
            Standard pan-India delivery takes 3–6 business days depending on
            your pin code.
          </li>
          <li>
            Custom-engraved or bridal pieces may take 7–10 business days to
            craft and deliver.
          </li>
        </ul>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          2. Insured & Tamper-Proof Packaging
        </h2>
        <p>
          All shipments are fully insured until they reach you and are packed in
          tamper-proof luxury boxes. Please do not accept a parcel if the outer
          seal appears damaged.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          3. Order Tracking
        </h2>
        <p>
          You can track your shipment anytime from the{" "}
          <span className="font-semibold text-[#1a1a1a]">Track Order</span>{" "}
          page using your order ID and email/phone number.
        </p>
      </div>
    </PolicyPageLayout>
  );
}
