"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, Sparkles, User, X, RotateCcw, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface EarringTryOnModalProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  earringImage: string;
  price: number;
  onAddToBag: () => void;
}

const MODEL_PRESETS = [
  {
    id: "model-1",
    label: "Bridal Portrait",
    src: "/images/hero-banner.jpg",
    defaultX: 28,
    defaultY: 36,
    singleEar: true,
  },
  {
    id: "model-2",
    label: "Classic Studio",
    src: "/images/hero-banner-2.jpg",
    defaultX: 30,
    defaultY: 40,
    singleEar: true,
  },
];

export default function EarringTryOnModal({
  open,
  onClose,
  productName,
  earringImage,
  price,
  onAddToBag,
}: EarringTryOnModalProps) {
  const [mode, setMode] = useState<"model" | "camera">("model");
  const [modelIdx, setModelIdx] = useState(0);
  const [scale, setScale] = useState(1);
  const [offsetY, setOffsetY] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!open || mode !== "camera") {
      stopCamera();
      return;
    }

    let cancelled = false;

    const startCamera = async () => {
      setCameraError(null);
      setCameraReady(false);
      try {
        if (typeof window !== "undefined" && !window.isSecureContext) {
          setCameraError(
            "Live camera streaming requires HTTPS (works on Vercel & localhost). On local HTTP, tap 'Take Selfie / Upload Photo' below!"
          );
          return;
        }
        if (!navigator.mediaDevices?.getUserMedia) {
          setCameraError(
            "Camera streaming is not supported in this browser. Tap 'Take Selfie / Upload Photo' below!"
          );
          return;
        }
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            // autoPlay attribute handles playback on some mobile browsers
          }
          setCameraReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof Error ? err.message : "Camera permission denied";
          setCameraError(
            `Could not start live camera (${msg}). You can tap 'Take Selfie / Upload Photo' below or switch to Model View!`
          );
        }
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [open, mode]);

  if (!open) return null;

  const currentModel = MODEL_PRESETS[modelIdx % MODEL_PRESETS.length];
  const resetAdjustments = () => {
    setScale(1);
    setOffsetX(0);
    setOffsetY(0);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#e5dfd5] flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#eee6da] flex items-center justify-between gap-3 bg-cream-band">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-widest text-accent font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Virtual Earring Try-On
            </p>
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#1a1a1a] truncate">
              {productName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close try-on"
            className="w-8 h-8 rounded-full bg-white border border-[#e5dfd5] flex items-center justify-center hover:bg-black hover:text-white transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-3 pb-2 flex items-center justify-center gap-3 border-b border-[#f0eae0]">
          <button
            type="button"
            onClick={() => {
              setMode("model");
              resetAdjustments();
            }}
            className={`px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition ${
              mode === "model"
                ? "bg-[#1a1a1a] text-white"
                : "bg-cream-band text-[#1a1a1a] border border-[#e5dfd5] hover:border-black"
            }`}
          >
            <User className="w-3.5 h-3.5" /> Try on Model
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("camera");
              resetAdjustments();
            }}
            className={`px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition ${
              mode === "camera"
                ? "bg-[#1a1a1a] text-white"
                : "bg-cream-band text-[#1a1a1a] border border-[#e5dfd5] hover:border-black"
            }`}
          >
            <Camera className="w-3.5 h-3.5" /> Live Camera
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 overflow-y-auto">
          {/* Preview Canvas */}
          <div className="md:col-span-7 relative aspect-[3/4] max-h-[430px] mx-auto w-full rounded-xl overflow-hidden bg-[#181412] border border-[#e5dfd5]">
            {mode === "model" ? (
              <>
                <Image
                  src={currentModel.src}
                  alt={currentModel.label}
                  fill
                  sizes="480px"
                  className="object-cover object-center"
                />
                {/* Earring overlay on model */}
                <div
                  style={{
                    left: `${currentModel.defaultX + offsetX}%`,
                    top: `${currentModel.defaultY + offsetY}%`,
                    transform: `translate(-50%, -20%) scale(${scale})`,
                  }}
                  className="pointer-events-none absolute w-14 h-16 sm:w-16 sm:h-20 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] transition-transform duration-100"
                >
                  <Image
                    src={earringImage}
                    alt={productName}
                    fill
                    sizes="72px"
                    className="object-contain"
                  />
                </div>
              </>
            ) : (
              <>
                {selfieUrl ? (
                  <Image
                    src={selfieUrl}
                    alt="Your selfie try-on"
                    fill
                    unoptimized
                    sizes="480px"
                    className="object-cover"
                  />
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelfieUrl(URL.createObjectURL(file));
                      setCameraError(null);
                    }
                  }}
                />
                {!selfieUrl && !cameraReady && !cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center text-white text-xs">
                    Starting camera...
                  </div>
                )}
                {!selfieUrl && cameraError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/80 text-white space-y-3">
                    <Camera className="w-8 h-8 text-accent" />
                    <p className="text-xs sm:text-sm leading-relaxed">
                      {cameraError}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 rounded-full bg-accent text-black text-xs font-semibold"
                      >
                        Take Selfie / Upload Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("model")}
                        className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold"
                      >
                        Model View
                      </button>
                    </div>
                  </div>
                )}
                {(cameraReady || selfieUrl) && (
                  <>
                    {/* Subtle Face Alignment Guide */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-[52%] h-[62%] rounded-[50%] border-2 border-dashed border-white/45" />
                    </div>
                    {/* Left & Right Ear overlays */}
                    <div
                      style={{
                        left: `${24 + offsetX}%`,
                        top: `${48 + offsetY}%`,
                        transform: `translate(-50%, -20%) scale(${scale})`,
                      }}
                      className="pointer-events-none absolute w-14 h-16 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
                    >
                      <Image
                        src={earringImage}
                        alt={`${productName} left`}
                        fill
                        sizes="64px"
                        className="object-contain"
                      />
                    </div>
                    <div
                      style={{
                        left: `${76 - offsetX}%`,
                        top: `${48 + offsetY}%`,
                        transform: `translate(-50%, -20%) scale(${scale})`,
                      }}
                      className="pointer-events-none absolute w-14 h-16 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
                    >
                      <Image
                        src={earringImage}
                        alt={`${productName} right`}
                        fill
                        sizes="64px"
                        className="object-contain"
                      />
                    </div>
                    <div className="absolute bottom-3 inset-x-3 text-center pointer-events-none">
                      <span className="px-3 py-1 rounded-full bg-black/55 text-white text-[11px]">
                        Align your ears with the earrings &amp; adjust sliders
                      </span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          {/* Controls */}
          <div className="md:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {mode === "model" && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Select Model Look
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {MODEL_PRESETS.map((m, idx) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setModelIdx(idx);
                          resetAdjustments();
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                          modelIdx === idx
                            ? "border-[#1a1a1a] bg-cream-band text-[#1a1a1a]"
                            : "border-[#e5dfd5] text-muted hover:border-[#1a1a1a]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-xl bg-cream-band border border-[#ebe3d5] space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1a1a1a]">
                    Adjust Fit
                  </p>
                  <button
                    type="button"
                    onClick={resetAdjustments}
                    className="text-[11px] font-semibold text-accent inline-flex items-center gap-1 hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted">Earring Size</span>
                    <span className="font-semibold">{Math.round(scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.6}
                    step={0.05}
                    value={scale}
                    onChange={(e) => setScale(Number(e.target.value))}
                    className="w-full accent-[#1a1a1a]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted">Vertical Position</span>
                    <span className="font-semibold">{offsetY > 0 ? `+${offsetY}` : offsetY}%</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="w-full accent-[#1a1a1a]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted">Horizontal Position</span>
                    <span className="font-semibold">{offsetX > 0 ? `+${offsetX}` : offsetX}%</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={1}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="w-full accent-[#1a1a1a]"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-[#eee6da] pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">Price</span>
                <span className="text-lg font-bold text-[#1a1a1a]">
                  {formatPrice(price)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddToBag();
                  onClose();
                }}
                className="w-full py-3 rounded-full bg-[#1a1a1a] text-white text-sm font-semibold hover:bg-black transition inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
