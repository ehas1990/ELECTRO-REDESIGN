"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const AUTOPLAY_INTERVAL_MS = 5000;

interface HeroSlide {
  id: string;
  badgeEn: string;
  badgeAr: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  primaryLabelEn: string;
  primaryLabelAr: string;
  primaryHref: string;
  secondaryLabelEn: string;
  secondaryLabelAr: string;
  secondaryHref: string;
  image: string;
  imageAlt: string;
  chipLabelEn: string;
  chipLabelAr: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "smartphones",
    badgeEn: "2026 Flagship Smartphones",
    badgeAr: "تشكيلة الهواتف الرائدة 2026",
    titleEn: "Precision Tech for Everyday Life.",
    titleAr: "تقنية دقيقة لحياتك اليومية.",
    descEn:
      "Discover flagship 5G smartphones, pro camera systems, and titanium hardware backed by official warranty across Oman.",
    descAr:
      "اكتشف أحدث هواتف الجيل الخامس الذكية وأنظمة التصوير الاحترافية مع ضمان رسمي وتوصيل سريع في عُمان.",
    primaryLabelEn: "Shop Now",
    primaryLabelAr: "تسوق الآن",
    primaryHref: "/shop",
    secondaryLabelEn: "Explore Smartphones",
    secondaryLabelAr: "استكشف الهواتف",
    secondaryHref: "/category/mobiles-tablets",
    image: "/images/hero/hero-devices.jpg",
    imageAlt: "Flagship smartphones and connected electronics ecosystem",
    chipLabelEn: "Official 5G Flagships",
    chipLabelAr: "هواتف 5G رسمية",
  },
  {
    id: "laptops",
    badgeEn: "Pro Ultrabooks & Workstations",
    badgeAr: "أجهزة لابتوب فائقة الأداء",
    titleEn: "Studio Power in Featherweight Form.",
    titleAr: "قوة استوديو في تصميم فائق الخفة.",
    descEn:
      "OLED creator laptops, desktop-class silicon, and all-day battery life engineered for seamless productivity.",
    descAr:
      "أجهزة لابتوب بشاشات OLED عالية الدقة ومعالجات احترافية وبطارية تدوم طوال اليوم.",
    primaryLabelEn: "Shop Laptops",
    primaryLabelAr: "تسوق اللابتوب",
    primaryHref: "/category/laptops-computers",
    secondaryLabelEn: "View All Products",
    secondaryLabelAr: "عرض جميع المنتجات",
    secondaryHref: "/shop",
    image: "/images/products/laptop-pro.jpg",
    imageAlt: "Pro OLED ultrabook laptop",
    chipLabelEn: "OLED Creator Series",
    chipLabelAr: "سلسلة OLED للمبدعين",
  },
  {
    id: "headphones",
    badgeEn: "Studio ANC Audio",
    badgeAr: "صوتيات استوديو احترافية",
    titleEn: "Pure Silence. Spatial Precision.",
    titleAr: "عزل نقي. دقة صوتية محيطية.",
    descEn:
      "Lossless wireless headphones and portable speakers tuned for studio clarity, deep bass, and all-day comfort.",
    descAr:
      "سماعات لاسلكية بعزل ضوضاء احترافي ومكبرات صوت بوضوح استوديو وراحة طوال اليوم.",
    primaryLabelEn: "Shop Headphones",
    primaryLabelAr: "تسوق السماعات",
    primaryHref: "/category/headphones-speakers",
    secondaryLabelEn: "Explore Audio",
    secondaryLabelAr: "استكشف الصوتيات",
    secondaryHref: "/shop",
    image: "/images/hero/promo-audio.jpg",
    imageAlt: "Wireless studio noise-cancelling headphones",
    chipLabelEn: "Active Noise Cancelling",
    chipLabelAr: "عزل ضوضاء نشط",
  },
];

export function HeroSection3D() {
  const { language, isRtl } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isAr = language === "ar";

  const sectionRef = useRef<HTMLElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [canHover3D, setCanHover3D] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover3D(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number, nextDir?: 1 | -1) => {
      const total = HERO_SLIDES.length;
      const wrapped = ((nextIndex % total) + total) % total;
      if (wrapped === activeSlide) return;
      setDirection(nextDir ?? (nextIndex > activeSlide ? 1 : -1));
      setActiveSlide(wrapped);
    },
    [activeSlide]
  );

  const goNext = useCallback(() => {
    goToSlide(activeSlide + 1, 1);
  }, [activeSlide, goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(activeSlide - 1, -1);
  }, [activeSlide, goToSlide]);

  // Autoplay every 5s, paused on hover or focus
  useEffect(() => {
    if (isPaused || prefersReduced) return;
    const timer = setInterval(() => {
      setDirection(1);
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPaused, prefersReduced, activeSlide]);

  // Subtle pointer 3D tilt on desktop
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const smoothX = useSpring(rawX, { stiffness: 180, damping: 24, mass: 0.7 });
  const smoothY = useSpring(rawY, { stiffness: 180, damping: 24, mass: 0.7 });
  const rotateX = useTransform(smoothY, [0, 1], [5, -5]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const glowX = useTransform(smoothX, [0, 1], [20, 80]);
  const glowY = useTransform(smoothY, [0, 1], [20, 80]);
  const ambientGlow = useMotionTemplate`radial-gradient(520px circle at ${glowX}% ${glowY}%, rgba(247, 90, 19, 0.12), rgba(247, 90, 19, 0.03) 45%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHover3D || prefersReduced || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    rawX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    rawY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
    rawX.set(0.5);
    rawY.set(0.5);
  };

  // Mobile & Tablet horizontal touch swipe
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (!t) return;
    setIsPaused(true);
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    setIsPaused(false);
    const t = e.changedTouches[0];
    if (!t || !touchStartRef.current) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
    const step = (dx < 0 ? 1 : -1) * (isRtl ? -1 : 1);
    if (step > 0) goNext();
    else goPrev();
  };

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={isAr ? "عرض المنتجات الرئيسية" : "Featured Electronics Slider"}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="electro-hero-slider relative w-full overflow-hidden bg-gradient-to-br from-background via-background to-surface text-secondary border-b border-border touch-pan-y"
    >
      {/* Subtle Ambient Warm Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 80% at 85% 20%, rgba(247, 90, 19, 0.09) 0%, rgba(250, 250, 248, 0) 60%), radial-gradient(70% 70% at 10% 90%, rgba(255, 240, 232, 0.9) 0%, rgba(250, 250, 248, 0) 60%)",
        }}
      />

      {!prefersReduced && canHover3D && (
        <motion.div
          aria-hidden="true"
          style={{ background: ambientGlow }}
          className="pointer-events-none absolute inset-0 hidden md:block"
        />
      )}

      {/* Desktop / Tablet Side Arrows */}
      <button
        type="button"
        onClick={goPrev}
        aria-label={isAr ? "الشريحة السابقة" : "Previous slide"}
        className="hidden lg:flex absolute start-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-border bg-background/90 text-secondary shadow-md backdrop-blur-xs hover:border-primary hover:text-primary transition-all cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label={isAr ? "الشريحة التالية" : "Next slide"}
        className="hidden lg:flex absolute end-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-border bg-background/90 text-secondary shadow-md backdrop-blur-xs hover:border-primary hover:text-primary transition-all cursor-pointer"
      >
        <ChevronRight className="h-5 w-5 rtl:rotate-180" />
      </button>

      <div className="container-electro relative z-10 py-6 sm:py-10 lg:py-16">
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:gap-8 lg:gap-12 items-center">
          {/* Left Column (50%): Heading, Description & CTAs */}
          <div className="text-start flex flex-col justify-center min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`text-${slide.id}`}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, x: direction * 18 }
                }
                animate={{ opacity: 1, y: 0, x: 0 }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: -10, x: -direction * 18 }
                }
                transition={{
                  duration: prefersReduced ? 0.01 : 0.36,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="space-y-2.5 sm:space-y-4 lg:space-y-5"
              >
                <div>
                  <span className="label-text inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-accent px-2 py-1 sm:px-3.5 sm:py-1.5 text-[9px] sm:text-xs text-primary border border-primary/20 max-w-full">
                    <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                    <span className="truncate">{isAr ? slide.badgeAr : slide.badgeEn}</span>
                  </span>
                </div>

                <h1 className="font-display font-semibold tracking-tight text-secondary text-base leading-[1.15] sm:text-3xl md:text-4xl lg:text-[56px] xl:text-[64px] lg:leading-[1.06]">
                  {isAr ? slide.titleAr : slide.titleEn}
                </h1>

                <p className="body-text text-secondary/75 max-w-xl text-[11px] leading-snug sm:text-sm lg:text-base line-clamp-3 sm:line-clamp-none">
                  {isAr ? slide.descAr : slide.descEn}
                </p>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1 lg:pt-2">
                  <motion.div
                    whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  >
                    <Link
                      href={slide.primaryHref}
                      className="btn-primary whitespace-nowrap px-3 py-2 sm:px-4 sm:py-2.5 lg:px-6 lg:py-3.5 text-[11px] sm:text-xs lg:text-[15px]"
                    >
                      <span>
                        {isAr ? slide.primaryLabelAr : slide.primaryLabelEn}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rtl:rotate-180 shrink-0" />
                    </Link>
                  </motion.div>

                  <motion.div
                    whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  >
                    <Link
                      href={slide.secondaryHref}
                      className="btn-outline whitespace-nowrap px-3 py-2 sm:px-4 sm:py-2.5 lg:px-6 lg:py-3.5 text-[11px] sm:text-xs lg:text-[15px]"
                    >
                      <span>
                        {isAr ? slide.secondaryLabelAr : slide.secondaryLabelEn}
                      </span>
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Column (50%): Independent Animated Product Visual */}
          <div className="min-w-0">
            <div style={{ perspective: canHover3D ? 1200 : undefined }} className="relative mx-auto w-full">
              <motion.div
                style={
                  canHover3D && !prefersReduced
                    ? { rotateX, rotateY, transformStyle: "preserve-3d" }
                    : undefined
                }
                className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-surface shadow-[0_24px_60px_rgba(23,23,23,0.10)]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`img-${slide.id}`}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 1.04, x: direction * 28 }
                    }
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.97, x: -direction * 28 }
                    }
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.44,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={slide.image}
                      alt={slide.imageAlt}
                      fill
                      priority
                      sizes="(max-width: 1023px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Floating Feature Chip */}
                <div className="absolute bottom-2 start-2 sm:bottom-4 sm:start-4 z-10 rounded-full border border-border bg-background/92 px-2.5 py-1 sm:px-3.5 sm:py-1.5 backdrop-blur-md shadow-sm">
                  <span className="label-text text-[9px] sm:text-xs text-secondary whitespace-nowrap">
                    {isAr ? slide.chipLabelAr : slide.chipLabelEn}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom Controls: Mobile Arrows + Animated Orange Pill Progress Dots */}
        <div className="mt-8 sm:mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label={isAr ? "الشريحة السابقة" : "Previous slide"}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-secondary hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>

          <div
            role="tablist"
            aria-label={isAr ? "اختيار الشريحة" : "Slide pagination"}
            className="flex items-center gap-2"
          >
            {HERO_SLIDES.map((s, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${isAr ? "شريحة" : "Slide"} ${idx + 1}`}
                  onClick={() => goToSlide(idx)}
                  className={`relative h-2.5 overflow-hidden rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-10 bg-border"
                      : "w-2.5 bg-secondary/20 hover:bg-secondary/40"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      key={`progress-${activeSlide}-${isPaused}`}
                      initial={{ width: isPaused || prefersReduced ? "100%" : "0%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration:
                          isPaused || prefersReduced
                            ? 0.01
                            : AUTOPLAY_INTERVAL_MS / 1000,
                        ease: "linear",
                      }}
                      className="absolute inset-y-0 start-0 rounded-full bg-primary"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label={isAr ? "الشريحة التالية" : "Next slide"}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-secondary hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </section>
  );
}
