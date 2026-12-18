import React from "react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-4 text-center space-y-4">
      <p className="font-script text-4xl text-accent">Svarna</p>
      <h1 className="font-heading text-5xl font-bold text-primary">
        404 — Page Not Found
      </h1>
      <p className="text-sm text-muted max-w-md">
        The jewellery piece or page you are looking for may have moved or been
        archived.
      </p>
      <Link
        href="/"
        className="px-7 py-3 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
      >
        Return Home
      </Link>
    </div>
  );
}
