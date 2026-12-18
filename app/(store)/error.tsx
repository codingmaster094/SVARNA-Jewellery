"use client";

import React from "react";

export default function StoreError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
      <h2 className="font-heading text-3xl font-bold text-primary">
        Something went wrong
      </h2>
      <p className="text-sm text-muted">
        We encountered an unexpected issue loading this page.
      </p>
      <button
        type="button"
        onClick={reset}
        className="px-6 py-2.5 rounded-full bg-primary text-cream text-sm font-semibold"
      >
        Try Again
      </button>
    </div>
  );
}
