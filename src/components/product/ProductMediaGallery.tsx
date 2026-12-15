"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Expand,
  Image as ImageIcon,
  Play,
  RotateCcw,
  RotateCw,
  Video,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Product } from "@/types/store";
import { useLanguage } from "@/context/LanguageContext";
import { Product3DModelViewer } from "@/components/product/Product3DModelViewer";
import { resolveProduct3DModel } from "@/lib/product3d";
import { resolveProductVideos } from "@/lib/productVideo";

type MediaMode = "photo" | "video" | "3d" | "360";

export interface ProductVideoItem {
  url: string;
  title?: string;
  poster?: string;
}

export interface ProductWithMedia extends Product {
  model3dUrl?: string;
  spinImages?: string[];
  videoUrl?: string;
  videos?: ProductVideoItem[];
}

interface ProductMediaGalleryProps {
  product: ProductWithMedia;
  localizedName: string;
  discount: number;
  saveLabel: string;
  selectedVariantImage?: string;
}

export function ProductMediaGallery({
  product,
  localizedName,
  discount,
  saveLabel,
  selectedVariantImage,
}: ProductMediaGalleryProps) {
  const { language } = useLanguage();
  const prefersReduced = useReducedMotion();

  const galleryImages = useMemo(
    () => (product.gallery.length > 0 ? product.gallery : [product.image]),
    [product.gallery, product.image]
  );

  // Product-specific videos (or category-matched local demo MP4 fallback)
  const productVideos = useMemo<ProductVideoItem[]>(
    () => resolveProductVideos(product),
    [product]
  );

  const hasVideos = productVideos.length > 0;
  const [videoPlaying, setVideoPlaying] = useState(false);

  // Product-specific multi-angle 360° sequence
  const spinFrames = useMemo(
    () =>
      product.spinImages && product.spinImages.length >= 6
        ? product.spinImages
        : [],
    [product.spinImages]
  );

  const [mode, setMode] = useState<MediaMode>("photo");
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [photoZoomed, setPhotoZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [uploadedModelUrl, setUploadedModelUrl] = useState<string | undefined>(
    undefined
  );

  // Fetch dynamic product-specific 3D model mapping from /api/models
  useEffect(() => {
    let cancelled = false;
    fetch("/api/models")
      .then((r) => r.json())
      .then((data: { models?: Record<string, string> }) => {
        if (!cancelled && data.models) {
          setUploadedModelUrl(data.models[product.slug]);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [product.slug]);

  // 360° Spin state
  const [spinIndex, setSpinIndex] = useState(0);
  const spinDragRef = useRef<{
    active: boolean;
    startX: number;
    startIdx: number;
  }>({ active: false, startX: 0, startIdx: 0 });

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Reset all product-specific media state when switching products
  useEffect(() => {
    setMode("photo");
    setActivePhotoIdx(0);
    setActiveVideoIdx(0);
    setPhotoZoomed(false);
    setSpinIndex(0);
  }, [product.id]);

  // Sync displayed photo when a color variation is selected
  useEffect(() => {
    if (!selectedVariantImage) return;
    const idx = galleryImages.indexOf(selectedVariantImage);
    if (idx >= 0) {
      setActivePhotoIdx(idx);
      setPhotoZoomed(false);
    }
  }, [selectedVariantImage, galleryImages]);

  // Stop previous video playback when switching away from VIDEO mode or changing video
  useEffect(() => {
    if (mode !== "video" && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setVideoPlaying(false);
    }
  }, [mode]);

  const handleModeSwitch = (nextMode: MediaMode) => {
    if (nextMode === "video" && !hasVideos) return;
    if (nextMode !== "photo") setPhotoZoomed(false);
    if (nextMode !== "video") setVideoPlaying(false);
    setMode(nextMode);
  };

  const handleSelectVideo = (idx: number) => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setVideoPlaying(false);
    setActiveVideoIdx(idx);
  };

  const activePhoto =
    selectedVariantImage &&
    !galleryImages.includes(selectedVariantImage) &&
    activePhotoIdx === 0
      ? selectedVariantImage
      : (galleryImages[activePhotoIdx] ?? product.image);
  const activeVideo = productVideos[activeVideoIdx];
  const touchStartXRef = useRef<number | null>(null);

  const goPrevPhoto = () => {
    setPhotoZoomed(false);
    setActivePhotoIdx(
      (i) => (i - 1 + galleryImages.length) % galleryImages.length
    );
  };

  const goNextPhoto = () => {
    setPhotoZoomed(false);
    setActivePhotoIdx((i) => (i + 1) % galleryImages.length);
  };

  const goPrevVideo = () => {
    handleSelectVideo(
      (activeVideoIdx - 1 + productVideos.length) % productVideos.length
    );
  };

  const goNextVideo = () => {
    handleSelectVideo((activeVideoIdx + 1) % productVideos.length);
  };

  // 360° Spin pointer handlers
  const handleSpinPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (spinFrames.length === 0) return;
    spinDragRef.current = {
      active: true,
      startX: e.clientX,
      startIdx: spinIndex,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSpinPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!spinDragRef.current.active || spinFrames.length === 0) return;
    const dx = e.clientX - spinDragRef.current.startX;
    const step = Math.round(dx / 18);
    const total = spinFrames.length;
    const nextIdx =
      (((spinDragRef.current.startIdx + step) % total) + total) % total;
    if (nextIdx !== spinIndex) setSpinIndex(nextIdx);
  };

  const handleSpinPointerUp = () => {
    spinDragRef.current.active = false;
  };

  return (
    <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
      {/* Main Media Display */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-surface border border-border">
        <AnimatePresence mode="wait">
          {/* 1. PHOTO VIEW */}
          {mode === "photo" && (
            <motion.div
              key={`photo-${activePhoto}`}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartXRef.current === null || galleryImages.length <= 1)
                  return;
                const dx =
                  (e.changedTouches[0]?.clientX ?? touchStartXRef.current) -
                  touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(dx) > 40) {
                  if (dx > 0) goPrevPhoto();
                  else goNextPhoto();
                }
              }}
              className="group/stage relative h-full w-full overflow-hidden"
            >
              <Image
                src={activePhoto}
                alt={localizedName}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                onClick={() => setPhotoZoomed((z) => !z)}
                className={`object-cover transition-transform duration-300 ${
                  photoZoomed
                    ? "scale-150 cursor-zoom-out"
                    : "scale-100 cursor-zoom-in"
                }`}
              />

              <div className="absolute bottom-3 end-3 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPhotoZoomed((z) => !z)}
                  aria-label={photoZoomed ? "Zoom out" : "Zoom in"}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-background/95 border border-border text-secondary hover:border-primary hover:text-primary transition-colors cursor-pointer"
                >
                  {photoZoomed ? (
                    <ZoomOut className="h-4 w-4" />
                  ) : (
                    <ZoomIn className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open fullscreen image"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-background/95 border border-border text-secondary hover:border-primary hover:text-primary transition-colors cursor-pointer"
                >
                  <Expand className="h-4 w-4" />
                </button>
              </div>

              {galleryImages.length > 1 && (
                <>
                  <motion.button
                    whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                    type="button"
                    onClick={goPrevPhoto}
                    aria-label="Previous photo"
                    className="absolute start-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 border border-border text-secondary shadow-sm hover:border-primary hover:text-primary transition-all cursor-pointer md:opacity-75 md:group-hover/stage:opacity-100"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </motion.button>
                  <motion.button
                    whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                    type="button"
                    onClick={goNextPhoto}
                    aria-label="Next photo"
                    className="absolute end-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 border border-border text-secondary shadow-sm hover:border-primary hover:text-primary transition-all cursor-pointer md:opacity-75 md:group-hover/stage:opacity-100"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </motion.button>
                </>
              )}
            </motion.div>
          )}

          {/* 2. VIDEO PLAYER */}
          {mode === "video" && activeVideo && (
            <motion.div
              key={`video-${activeVideo.url}`}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (
                  touchStartXRef.current === null ||
                  productVideos.length <= 1
                )
                  return;
                const dx =
                  (e.changedTouches[0]?.clientX ?? touchStartXRef.current) -
                  touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(dx) > 40) {
                  if (dx > 0) goPrevVideo();
                  else goNextVideo();
                }
              }}
              className="group/stage relative h-full w-full flex flex-col items-center justify-center bg-secondary"
            >
              <video
                ref={videoRef}
                key={activeVideo.url}
                src={activeVideo.url}
                poster={activeVideo.poster ?? product.image}
                controls
                playsInline
                preload="metadata"
                onPlay={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
                onEnded={() => setVideoPlaying(false)}
                className="h-full w-full object-contain bg-secondary"
              />
              {!videoPlaying && (
                <button
                  type="button"
                  onClick={() => {
                    videoRef.current?.play().catch(() => undefined);
                  }}
                  aria-label="Play product video"
                  className="absolute z-10 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-background shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Play className="h-7 w-7 fill-current ms-0.5" />
                </button>
              )}

              {productVideos.length > 1 && (
                <>
                  <motion.button
                    whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                    type="button"
                    onClick={goPrevVideo}
                    aria-label="Previous video"
                    className="absolute start-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 border border-border text-secondary shadow-sm hover:border-primary hover:text-primary transition-all cursor-pointer md:opacity-75 md:group-hover/stage:opacity-100"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </motion.button>
                  <motion.button
                    whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                    type="button"
                    onClick={goNextVideo}
                    aria-label="Next video"
                    className="absolute end-3 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 border border-border text-secondary shadow-sm hover:border-primary hover:text-primary transition-all cursor-pointer md:opacity-75 md:group-hover/stage:opacity-100"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </motion.button>
                </>
              )}
            </motion.div>
          )}

          {/* 3. 3D VIEW (Three.js WebGL GLB/GLTF OrbitControls Viewer) */}
          {mode === "3d" && (
            <motion.div
              key="mode-3d"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative h-full w-full"
            >
              <Product3DModelViewer
                modelUrl={uploadedModelUrl ?? resolveProduct3DModel(product)}
                fallbackImage={activePhoto}
                productName={localizedName}
                language={language}
                onClose={() => handleModeSwitch("photo")}
              />
            </motion.div>
          )}

          {/* 4. 360° SPIN (Preserved) */}
          {mode === "360" && (
            <motion.div
              key="mode-360"
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              onPointerDown={handleSpinPointerDown}
              onPointerMove={handleSpinPointerMove}
              onPointerUp={handleSpinPointerUp}
              onPointerCancel={handleSpinPointerUp}
              className="relative h-full w-full flex flex-col items-center justify-center bg-surface touch-none select-none"
            >
              {spinFrames.length >= 6 ? (
                <>
                  <Image
                    src={spinFrames[spinIndex]}
                    alt={`${localizedName} 360° view`}
                    fill
                    className="object-cover pointer-events-none"
                  />
                  <div className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-between">
                    <span className="label-text rounded-full bg-secondary/85 text-background px-3 py-1">
                      360° ·{" "}
                      {Math.round((spinIndex / spinFrames.length) * 360)}°
                    </span>
                    <button
                      type="button"
                      onClick={() => setSpinIndex(0)}
                      className="inline-flex items-center gap-1 rounded-full bg-background/95 border border-border px-3 py-1.5 small-text font-medium text-secondary hover:border-primary cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{language === "ar" ? "إعادة" : "Reset"}</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Image
                    src={activePhoto}
                    alt={localizedName}
                    fill
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    className="object-cover pointer-events-none"
                  />
                  {galleryImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIdx(
                            (i) =>
                              (i - 1 + galleryImages.length) %
                              galleryImages.length
                          )
                        }
                        aria-label="Previous angle"
                        className="absolute start-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 border border-border text-secondary hover:border-primary hover:text-primary transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIdx(
                            (i) => (i + 1) % galleryImages.length
                          )
                        }
                        aria-label="Next angle"
                        className="absolute end-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 border border-border text-secondary hover:border-primary hover:text-primary transition-colors cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <div className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-between">
                    <span className="label-text rounded-full bg-secondary/85 text-background px-3 py-1">
                      {language === "ar"
                        ? `عرض المعرض (${activePhotoIdx + 1}/${galleryImages.length})`
                        : `Gallery View (${activePhotoIdx + 1}/${galleryImages.length})`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActivePhotoIdx(0)}
                      className="inline-flex items-center gap-1 rounded-full bg-background/95 border border-border px-3 py-1.5 small-text font-medium text-secondary hover:border-primary cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{language === "ar" ? "إعادة" : "Reset"}</span>
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Discount Badge */}
        {discount > 0 && (
          <span className="label-text absolute top-4 start-4 z-20 rounded-full bg-accent px-3 py-1.5 text-primary border border-primary/20 pointer-events-none">
            {saveLabel}
          </span>
        )}
      </div>

      {/* FOUR MEDIA OPTION THUMBNAILS: PHOTO, VIDEO, 3D VIEW, 360° SPIN */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Product media options"
          className="grid grid-cols-4 gap-2.5"
        >
          {[
            {
              id: "photo" as MediaMode,
              label: language === "ar" ? "الصور" : "PHOTO",
              icon: ImageIcon,
              thumb: activePhoto,
              disabled: false,
            },
            {
              id: "video" as MediaMode,
              label: language === "ar" ? "فيديو" : "VIDEO",
              icon: Video,
              thumb: null,
              disabled: !hasVideos,
            },
            {
              id: "3d" as MediaMode,
              label: language === "ar" ? "ثلاثي الأبعاد" : "3D VIEW",
              icon: Box,
              thumb: null,
              disabled: false,
            },
            {
              id: "360" as MediaMode,
              label: language === "ar" ? "360°" : "360° SPIN",
              icon: RotateCw,
              thumb: null,
              disabled: false,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={item.disabled}
                onClick={() => handleModeSwitch(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1.5 h-20 rounded-2xl border overflow-hidden transition-all ${
                  item.disabled
                    ? "border-border bg-surface/60 text-secondary/35 opacity-60 cursor-not-allowed"
                    : active
                      ? "border-primary ring-2 ring-primary/25 bg-accent text-primary cursor-pointer"
                      : "border-border bg-surface text-secondary hover:border-secondary cursor-pointer"
                }`}
              >
                {item.thumb ? (
                  <>
                    <Image
                      src={item.thumb}
                      alt={item.label}
                      fill
                      className="object-cover opacity-35"
                    />
                    <Icon className="relative z-10 h-4 w-4" />
                    <span className="relative z-10 label-text font-semibold">
                      {item.label}
                    </span>
                  </>
                ) : (
                  <>
                    <Icon className="h-5 w-5" />
                    <span className="label-text font-semibold">
                      {item.label}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/90 p-4 backdrop-blur-sm"
            onClick={() => setLightboxOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={localizedName}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl aspect-[4/3] rounded-3xl overflow-hidden bg-surface border border-border"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen"
                className="absolute top-4 end-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-background text-secondary hover:bg-primary hover:text-background transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <Image
                src={activePhoto}
                alt={localizedName}
                fill
                className="object-contain"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
