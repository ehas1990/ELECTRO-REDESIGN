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
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Video,
  Volume1,
  Volume2,
  VolumeX,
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
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoVolume, setVideoVolume] = useState(0.8);
  const [videoError, setVideoError] = useState(false);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const videoStageRef = useRef<HTMLDivElement | null>(null);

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
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioGainRef = useRef<GainNode | null>(null);
  const audioLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCheckTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopFallbackAudio = () => {
    if (audioCheckTimerRef.current) {
      clearTimeout(audioCheckTimerRef.current);
      audioCheckTimerRef.current = null;
    }
    if (audioLoopRef.current) {
      clearInterval(audioLoopRef.current);
      audioLoopRef.current = null;
    }
    if (audioGainRef.current) {
      try {
        audioGainRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      audioGainRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  };

  const playClearNote = (ctx: AudioContext, dest: AudioNode, freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    // Clean, click-free ADSR envelope
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.9, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    osc.connect(env);
    env.connect(dest);
    osc.start(now);
    osc.stop(now + 0.78);
  };

  const startFallbackAudioIfSilent = () => {
    const el = videoRef.current as
      | (HTMLVideoElement & {
          mozHasAudio?: boolean;
          webkitAudioDecodedByteCount?: number;
          audioTracks?: { length: number };
        })
      | null;
    if (!el || typeof window === "undefined" || audioCtxRef.current) return;

    const AudioCtx =
      window.AudioContext ||
      (
        window as unknown as {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      // Create & resume synchronously inside the play gesture for iOS/mobile Safari support
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => undefined);
      }
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(
        (videoMuted ? 0 : videoVolume) * 0.25,
        ctx.currentTime
      );
      masterGain.connect(ctx.destination);

      audioCtxRef.current = ctx;
      audioGainRef.current = masterGain;

      // Verify after 220ms whether the video has its own embedded audio track
      if (audioCheckTimerRef.current) clearTimeout(audioCheckTimerRef.current);
      audioCheckTimerRef.current = setTimeout(() => {
        if (!videoRef.current || videoRef.current.paused) {
          stopFallbackAudio();
          return;
        }
        const hasNativeAudio =
          Boolean(el.mozHasAudio) ||
          (typeof el.webkitAudioDecodedByteCount === "number" &&
            el.webkitAudioDecodedByteCount > 0) ||
          (el.audioTracks !== undefined && el.audioTracks.length > 0);

        if (hasNativeAudio) {
          stopFallbackAudio();
          return;
        }

        const melody = [523.25, 659.25, 783.99, 659.25];
        let step = 0;
        playClearNote(ctx, masterGain, melody[step % melody.length]);
        step += 1;
        audioLoopRef.current = setInterval(() => {
          if (!videoRef.current || videoRef.current.paused || !audioCtxRef.current) {
            stopFallbackAudio();
            return;
          }
          playClearNote(ctx, masterGain, melody[step % melody.length]);
          step += 1;
        }, 700);
      }, 220);
    } catch {
      // Ignore Web Audio errors in restricted environments
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsVideoFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      stopFallbackAudio();
    };
  }, []);

  const formatVideoTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleTogglePlayPause = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void handlePlayVideo();
    } else {
      el.pause();
    }
  };

  const handleSeekVideo = (nextTime: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = nextTime;
    setVideoCurrentTime(nextTime);
  };

  const handleToggleVideoFullscreen = async () => {
    const stage = videoStageRef.current;
    const el = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (stage?.requestFullscreen) {
        await stage.requestFullscreen();
      } else if (el?.webkitEnterFullscreen) {
        el.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen permission errors
    }
  };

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
      stopFallbackAudio();
    }
  }, [mode]);

  // Keep HTML <video> element and fallback audio synchronized with React state
  useEffect(() => {
    const el = videoRef.current;
    if (!el || mode !== "video") return;
    el.defaultMuted = false;
    el.muted = videoMuted;
    el.volume = videoVolume;
    if (audioGainRef.current && audioCtxRef.current) {
      audioGainRef.current.gain.setTargetAtTime(
        (videoMuted ? 0 : videoVolume) * 0.25,
        audioCtxRef.current.currentTime,
        0.02
      );
    }
  }, [mode, activeVideoIdx, videoMuted, videoVolume]);

  const handlePlayVideo = async () => {
    const el = videoRef.current;
    if (!el) return;
    setVideoError(false);
    el.defaultMuted = false;
    el.muted = videoMuted;
    el.volume = videoVolume;
    try {
      await el.play();
    } catch {
      // Respect browser autoplay policies: fall back to muted playback if unmuted play is blocked
      el.muted = true;
      setVideoMuted(true);
      await el.play().catch(() => {
        setVideoError(true);
      });
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    const nextMuted = !videoMuted;
    setVideoMuted(nextMuted);
    if (!nextMuted && videoVolume === 0) {
      setVideoVolume(0.8);
      if (el) el.volume = 0.8;
    }
    if (el) {
      el.muted = nextMuted;
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVideoVolume(clamped);
    const shouldMute = clamped === 0;
    setVideoMuted(shouldMute);
    if (videoRef.current) {
      videoRef.current.volume = clamped;
      videoRef.current.muted = shouldMute;
    }
  };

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
    stopFallbackAudio();
    setVideoPlaying(false);
    setVideoCurrentTime(0);
    setVideoDuration(0);
    setVideoError(false);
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
              ref={videoStageRef}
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
                muted={videoMuted}
                playsInline
                preload="metadata"
                onClick={handleTogglePlayPause}
                onLoadedMetadata={(e) => {
                  const el = e.currentTarget;
                  el.defaultMuted = false;
                  el.muted = videoMuted;
                  el.volume = videoVolume;
                  setVideoDuration(Number.isFinite(el.duration) ? el.duration : 0);
                  setVideoCurrentTime(el.currentTime || 0);
                  setVideoError(false);
                }}
                onTimeUpdate={(e) => {
                  setVideoCurrentTime(e.currentTarget.currentTime);
                }}
                onVolumeChange={(e) => {
                  const el = e.currentTarget;
                  setVideoMuted(el.muted || el.volume === 0);
                  if (el.volume > 0) setVideoVolume(el.volume);
                }}
                onError={() => {
                  stopFallbackAudio();
                  setVideoError(true);
                }}
                onPlay={() => {
                  setVideoPlaying(true);
                  startFallbackAudioIfSilent();
                }}
                onPause={() => {
                  setVideoPlaying(false);
                  stopFallbackAudio();
                }}
                onEnded={() => {
                  setVideoPlaying(false);
                  stopFallbackAudio();
                }}
                className="h-full w-full object-contain bg-secondary cursor-pointer"
              />

              {videoError && (
                <div className="absolute inset-x-4 bottom-16 z-20 rounded-xl border border-border bg-background/95 px-4 py-2.5 text-center small-text text-secondary shadow-md">
                  {language === "ar"
                    ? "تعذر تشغيل الفيديو. يرجى المحاولة مرة أخرى."
                    : "Unable to load this video. Please try again."}
                </div>
              )}

              {!videoPlaying && !videoError && (
                <button
                  type="button"
                  onClick={handlePlayVideo}
                  aria-label="Play product video"
                  className="absolute z-10 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-background shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Play className="h-7 w-7 fill-current ms-0.5" />
                </button>
              )}

              {/* YouTube-Style Bottom Video Control Bar */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-secondary/95 via-secondary/75 to-transparent px-3 pt-7 pb-2.5 sm:px-4"
              >
                {/* Progress / Timeline Bar */}
                <div className="mb-2 flex items-center">
                  <input
                    type="range"
                    min={0}
                    max={videoDuration > 0 ? videoDuration : 1}
                    step={0.1}
                    value={Math.min(videoCurrentTime, videoDuration || 1)}
                    onChange={(e) => handleSeekVideo(parseFloat(e.target.value))}
                    aria-label={language === "ar" ? "شريط التقدم" : "Video progress"}
                    className="h-1 w-full cursor-pointer accent-[#F75A13] rounded-full"
                  />
                </div>

                {/* Controls Row: Play/Pause, Volume, Time | Fullscreen */}
                <div className="flex items-center justify-between gap-3 text-background">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      aria-label={
                        videoPlaying
                          ? language === "ar"
                            ? "إيقاف مؤقت"
                            : "Pause video"
                          : language === "ar"
                            ? "تشغيل"
                            : "Play video"
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full text-background hover:text-primary transition-colors cursor-pointer shrink-0"
                    >
                      {videoPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                    </button>

                    {/* Volume Icon + Slider (YouTube-style) */}
                    <div className="group/vol flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        aria-label={
                          videoMuted || videoVolume === 0
                            ? language === "ar"
                              ? "إلغاء كتم الصوت"
                              : "Unmute video"
                            : language === "ar"
                              ? "كتم الصوت"
                              : "Mute video"
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full text-background hover:text-primary transition-colors cursor-pointer"
                      >
                        {videoMuted || videoVolume === 0 ? (
                          <VolumeX className="h-4 w-4" />
                        ) : videoVolume < 0.5 ? (
                          <Volume1 className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={videoMuted ? 0 : videoVolume}
                        onChange={(e) =>
                          handleVolumeChange(parseFloat(e.target.value))
                        }
                        aria-label={
                          language === "ar" ? "مستوى الصوت" : "Video volume"
                        }
                        className="h-1 w-14 sm:w-20 cursor-pointer accent-[#F75A13] rounded-full"
                      />
                    </div>

                    <span
                      dir="ltr"
                      className="text-xs font-medium tabular-nums text-background/90 whitespace-nowrap"
                    >
                      {formatVideoTime(videoCurrentTime)} /{" "}
                      {formatVideoTime(videoDuration)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleVideoFullscreen}
                    aria-label={
                      isVideoFullscreen
                        ? language === "ar"
                          ? "إنهاء ملء الشاشة"
                          : "Exit fullscreen"
                        : language === "ar"
                          ? "ملء الشاشة"
                          : "Fullscreen"
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full text-background hover:text-primary transition-colors cursor-pointer shrink-0"
                  >
                    {isVideoFullscreen ? (
                      <Minimize2 className="h-4 w-4" />
                    ) : (
                      <Maximize2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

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
