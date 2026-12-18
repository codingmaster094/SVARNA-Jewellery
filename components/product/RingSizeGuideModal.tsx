"use client";

import React from "react";
import { X, Ruler } from "lucide-react";

const RING_SIZES = [
  { indian: "6", us: "3.5", diameter: "14.5 mm", circumference: "45.5 mm" },
  { indian: "7", us: "4", diameter: "14.9 mm", circumference: "46.8 mm" },
  { indian: "8", us: "4.5", diameter: "15.3 mm", circumference: "48.0 mm" },
  { indian: "9", us: "5", diameter: "15.7 mm", circumference: "49.3 mm" },
  { indian: "10", us: "5.5", diameter: "16.1 mm", circumference: "50.6 mm" },
  { indian: "12", us: "6", diameter: "16.5 mm", circumference: "51.9 mm" },
  { indian: "14", us: "7", diameter: "17.3 mm", circumference: "54.4 mm" },
];

export default function RingSizeGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-cream rounded-2xl max-w-lg w-full p-6 border border-accent/40 shadow-2xl z-10">
        <div className="flex items-center justify-between border-b border-accent/25 pb-3 mb-4">
          <div className="flex items-center gap-2 text-primary">
            <Ruler className="w-5 h-5 text-accent" />
            <h3 className="font-heading text-2xl font-bold">Ring Size Guide</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-1.5 rounded-full hover:bg-blush"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-muted mb-4 leading-relaxed">
          Wrap a strip of paper snugly around the base of your finger, mark the
          overlap, and measure the length in millimetres against a ruler to find
          your circumference.
        </p>

        <div className="overflow-x-auto bg-white rounded-xl border border-accent/25">
          <table className="w-full text-xs text-left">
            <thead className="bg-blush/70 text-primary font-semibold">
              <tr>
                <th className="px-3 py-2.5">Indian Size</th>
                <th className="px-3 py-2.5">US Size</th>
                <th className="px-3 py-2.5">Inner Diameter</th>
                <th className="px-3 py-2.5">Circumference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-accent/15">
              {RING_SIZES.map((row) => (
                <tr key={row.indian} className="hover:bg-cream/60">
                  <td className="px-3 py-2 font-semibold">{row.indian}</td>
                  <td className="px-3 py-2">{row.us}</td>
                  <td className="px-3 py-2">{row.diameter}</td>
                  <td className="px-3 py-2">{row.circumference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
