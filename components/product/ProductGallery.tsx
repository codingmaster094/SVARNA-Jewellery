"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  name: string;
  videoUrl?: string;
  engravingText?: string;
  engravingColor?: string;
}

export default function ProductGallery({
  images,
  name,
  videoUrl,
  engravingText,
}: ProductGalleryProps) {
  const safeImages =
    images && images.length > 0 ? images : ["/images/placeholder.jpg"];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className="flex flex-col-reverse md:flex-row gap-3 md:gap-4">
      {/* Thumbnails (left on desktop, bottom on mobile) */}
      <div className="flex md:flex-col items-center gap-2.5 overflow-x-auto md:overflow-y-auto md:max-h-[540px] pb-1 md:pb-0 shrink-0">
        {safeImages.map((img, idx) => (
          <button
            key={`${img}-${idx}`}
            type="button"
            onClick={() => {
              setShowVideo(false);
              setSelectedIdx(idx);
            }}
            className={`relative w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
              !showVideo && selectedIdx === idx
                ? "border-primary ring-2 ring-accent/40"
                : "border-accent/25 opacity-75 hover:opacity-100"
            }`}
          >
            <Image
              src={img}
              alt={`${name} view ${idx + 1}`}
              fill
              sizes="80px"
              className="object-cover"
            />
          </button>
        ))}

        {videoUrl && (
          <button
            type="button"
            onClick={() => setShowVideo(true)}
            className={`w-16 h-16 md:w-20 md:h-20 rounded-xl border-2 shrink-0 flex flex-col items-center justify-center gap-1 bg-blush/70 text-primary text-xs font-semibold transition ${
              showVideo ? "border-primary" : "border-accent/25"
            }`}
          >
            <Play className="w-5 h-5" />
            <span>Video</span>
          </button>
        )}
      </div>

      {/* Main Display */}
      <div className="flex-1 relative aspect-square md:max-h-[540px] rounded-2xl overflow-hidden bg-white border border-accent/30 luxury-shadow">
        {showVideo && videoUrl ? (
          <video
            src={videoUrl}
            controls
            autoPlay
            muted
            loop
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="relative w-full h-full">
            <Image
              src={safeImages[selectedIdx]}
              alt={name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />

            {/* Live Ring Inner-Band Engraving directly on main product image */}
            {selectedIdx === 0 && engravingText?.trim() && (
              <div
                className="pointer-events-none absolute left-[71%] top-[57%] -translate-x-1/2 -translate-y-1/2 -rotate-[42deg] min-w-[160px] sm:min-w-[205px] px-8 py-3.5 backdrop-blur-[18px] [mask-image:radial-gradient(ellipse_at_center,black_72%,transparent_100%)] flex items-center justify-center"
              >
                <span className="block text-sm sm:text-lg font-bold tracking-[0.22em] uppercase text-[#3b2a10]/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.4)] whitespace-nowrap leading-none text-center">
                  {engravingText.trim()}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
