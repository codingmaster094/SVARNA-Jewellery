import React from "react";
import PolicyPageLayout from "@/components/policies/PolicyPageLayout";

export const metadata = {
  title: "Privacy Policy | Svarna Jewellery",
  description:
    "Learn how Svarna Jewellery collects, protects, and uses your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      title="Privacy Policy"
      subtitle="Your trust is precious to us. Here is how Svarna Jewellery safeguards your personal data."
      activeHref="/policies/privacy"
    >
      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          1. Information We Collect
        </h2>
        <p>
          When you browse, register, or place an order on Svarna Jewellery, we
          collect information you provide directly—such as your name, email
          address, phone number, shipping/billing address, and order preferences
          (including ring sizes or engraving details).
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          2. How We Use Your Information
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To process, customize, and deliver your jewellery orders safely.</li>
          <li>To send order confirmations, tracking updates, and customer support responses.</li>
          <li>To improve our storefront experience, product recommendations, and security.</li>
          <li>To share exclusive collection previews or offers if you opt in to our newsletter.</li>
        </ul>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          3. Payment & Data Security
        </h2>
        <p>
          All online payments are processed through encrypted, PCI-DSS compliant
          payment gateways. Svarna Jewellery never stores your full card details
          or banking credentials on our servers.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#1a1a1a]">
          4. Contact Us
        </h2>
        <p>
          For any privacy-related questions or data deletion requests, please
          reach out to us at{" "}
          <span className="font-semibold text-[#1a1a1a]">
            care@svarnajewels.in
          </span>{" "}
          or call <span className="font-semibold text-[#1a1a1a]">1800-266-1888</span>.
        </p>
      </div>
    </PolicyPageLayout>
  );
}
