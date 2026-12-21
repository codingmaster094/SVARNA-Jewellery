"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Play, ZoomIn } from "lucide-react";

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
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Main Display */}
      <div
        className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-accent/30 luxury-shadow cursor-zoom-in"
        onMouseMove={!showVideo ? handleMouseMove : undefined}
        onMouseLeave={() => setZoomPos(null)}
      >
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
          <>
            <div
              className="relative w-full h-full transition-transform duration-200 ease-out"
              style={
                zoomPos
                  ? {
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      transform: "scale(1.85)",
                    }
                  : undefined
              }
            >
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
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[11px] font-medium text-primary flex items-center gap-1 pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5" /> Hover to zoom
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        {safeImages.map((img, idx) => (
          <button
            key={`${img}-${idx}`}
            type="button"
            onClick={() => {
              setShowVideo(false);
              setSelectedIdx(idx);
            }}
            className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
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
            className={`w-20 h-20 rounded-xl border-2 shrink-0 flex flex-col items-center justify-center gap-1 bg-blush/70 text-primary text-xs font-semibold transition ${
              showVideo ? "border-primary" : "border-accent/25"
            }`}
          >
            <Play className="w-5 h-5" />
            <span>Video</span>
          </button>
        )}
      </div>
    </div>
  );
}
