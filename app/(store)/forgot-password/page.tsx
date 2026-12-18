"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/providers/StoreProvider";

export default function ForgotPasswordPage() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [devLink, setDevLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (res.ok) {
        notify(json.message || "Reset instructions sent");
        if (json.data?.devResetLink) setDevLink(json.data.devResetLink);
      } else {
        notify(json.error || "Request failed", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 px-4">
      <div className="bg-white rounded-2xl p-8 border border-accent/35 luxury-shadow space-y-6">
        <div className="text-center">
          <h1 className="font-heading text-3xl font-bold text-primary">
            Reset Password
          </h1>
          <p className="text-sm text-muted mt-1">
            Enter your email to receive a password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-2.5 rounded-xl border border-accent/40 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-primary text-cream font-semibold text-sm hover:bg-primary-dark transition"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {devLink && (
          <div className="p-3 rounded-xl bg-blush text-xs text-primary break-all">
            Dev Reset Link:{" "}
            <Link href={devLink} className="underline font-semibold">
              {devLink}
            </Link>
          </div>
        )}

        <p className="text-center text-sm">
          <Link href="/login" className="text-primary font-semibold hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
