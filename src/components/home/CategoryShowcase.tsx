"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { Category } from "@/types/store";
import { useLanguage } from "@/context/LanguageContext";

interface CategoryStageItemProps {
  category: Category;
  index: number;
  total: number;
  activeFloat: MotionValue<number>;
  localizedName: string;
  isRtl: boolean;
  spread: number;
  prefersReduced: boolean | null;
  onHoverCenter: (index: number) => void;
}

function CategoryStageItem({
  category,
  index,
  total,
  activeFloat,
  localizedName,
  isRtl,
  spread,
  prefersReduced,
  onHoverCenter,
}: CategoryStageItemProps) {
  // Shortest circular distance from activeFloat in [-total/2, total/2]
  const offset = useTransform(activeFloat, (latest) => {
    let diff = index - latest;
    const half = total / 2;
    while (diff > half) diff -= total;
    while (diff < -half) diff += total;
    return diff;
  });

  const dirMultiplier = isRtl ? -1 : 1;

  const x = useTransform(offset, (o) => o * spread * dirMultiplier);
  const z = useTransform(offset, (o) => -Math.abs(o) * 120);
  const rotateY = useTransform(
    offset,
    (o) => Math.max(-36, Math.min(36, -o * 16 * dirMultiplier))
  );
  const rotateX = useTransform(offset, (o) => Math.min(7, Math.abs(o) * 2.2));
  const scale = useTransform(offset, (o) =>
    Math.max(0.56, 1 - Math.abs(o) * 0.18)
  );
  const opacity = useTransform(offset, (o) => {
    const abs = Math.abs(o);
    if (abs > 2.55) return 0;
    return Math.max(0.32, 1 - abs * 0.28);
  });
  const zIndex = useTransform(offset, (o) => Math.round(20 - Math.abs(o) * 4));
  const pointerEvents = useTransform(offset, (o) =>
    Math.abs(o) > 2.45 ? "none" : "auto"
  );

  return (
    <motion.div
      style={{
        x: prefersReduced ? 0 : x,
        z: prefersReduced ? 0 : z,
        rotateY: prefersReduced ? 0 : rotateY,
        rotateX: prefersReduced ? 0 : rotateX,
        scale: prefersReduced ? 1 : scale,
        opacity,
        zIndex,
        pointerEvents,
        transformStyle: "preserve-3d",
      }}
      onMouseEnter={() => onHoverCenter(index)}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <Link
        href={`/category/${category.slug}`}
        aria-label={localizedName}
        className="group block focus:outline-none"
      >
        <motion.div
          whileHover={
            prefersReduced
              ? undefined
              : {
                  y: -10,
                  scale: 1.05,
                  transition: { type: "spring", stiffness: 280, damping: 20 },
                }
          }
          whileTap={prefersReduced ? undefined : { scale: 0.97 }}
          className="relative h-44 w-44 sm:h-52 sm:w-52 lg:h-64 lg:w-64 rounded-3xl bg-surface border border-border/80 shadow-md overflow-hidden transition-shadow duration-300 group-hover:shadow-xl group-hover:border-primary/40"
        >
          <motion.div
            className="relative h-full w-full"
            animate={
              prefersReduced
                ? undefined
                : {
                    y: [0, -5, 0],
                  }
            }
            transition={
              prefersReduced
                ? undefined
                : {
                    duration: 4.5 + (index % 3) * 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
          >
            <Image
              src={category.image}
              alt={localizedName}
              fill
              sizes="(max-width: 767px) 176px, (max-width: 1023px) 208px, 256px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-108"
            />
          </motion.div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

export function CategoryShowcase() {
  const { language, isRtl, t, formatLocalizedPrice, getLocalizedCategory } =
    useLanguage();
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const [spread, setSpread] = useState(295);
  const [activeIndex, setActiveIndex] = useState(0);

  // Continuous target position for smooth 3D transitions (wheel + hover)
  const targetPosition = useMotionValue(0);
  const smoothFloat = useSpring(targetPosition, {
    stiffness: 145,
    damping: 24,
    mass: 0.6,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateSpread = () => {
      const w = window.innerWidth;
      if (w < 640) setSpread(195);
      else if (w <= 1024) setSpread(240);
      else setSpread(295);
    };
    updateSpread();
    window.addEventListener("resize", updateSpread);
    return () => window.removeEventListener("resize", updateSpread);
  }, []);

  useMotionValueEvent(smoothFloat, "change", (latest) => {
    const total = CATEGORIES.length;
    const wrapped = ((Math.round(latest) % total) + total) % total;
    setActiveIndex(wrapped);
  });

  // Bring hovered category smoothly to the center via shortest circular path
  const handleHoverCenter = (hoveredIndex: number) => {
    const total = CATEGORIES.length;
    const current = targetPosition.get();
    const currentWrapped = ((Math.round(current) % total) + total) % total;
    let delta = hoveredIndex - currentWrapped;
    const half = total / 2;
    while (delta > half) delta -= total;
    while (delta < -half) delta += total;
    if (delta !== 0) {
      targetPosition.set(Math.round(current) + delta);
    }
  };

  // Mouse wheel / trackpad navigation scoped to the carousel stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let wheelAccumulator = 0;
    let lastStepTime = 0;
    const threshold = 45;
    const cooldownMs = 140;

    const onWheel = (e: WheelEvent) => {
      const delta =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;

      e.preventDefault();
      const now = performance.now();
      wheelAccumulator += delta;

      if (
        Math.abs(wheelAccumulator) >= threshold &&
        now - lastStepTime >= cooldownMs
      ) {
        const step = wheelAccumulator > 0 ? 1 : -1;
        targetPosition.set(Math.round(targetPosition.get()) + step);
        wheelAccumulator = 0;
        lastStepTime = now;
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [targetPosition]);

  // Mobile & Tablet (<= 1024px) finger-tracking touch swipe with momentum
  const didSwipeRef = useRef(false);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let startPos = 0;
    let lock: "none" | "horizontal" | "vertical" = "none";

    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth > 1024 || e.touches.length !== 1) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      lastX = t.clientX;
      lastTime = performance.now();
      startPos = targetPosition.get();
      lock = "none";
      didSwipeRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (window.innerWidth > 1024 || e.touches.length !== 1) return;
      if (lock === "vertical") return;

      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (lock === "none") {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        lock = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
        if (lock === "vertical") return;
      }

      e.preventDefault();
      didSwipeRef.current = true;
      const dirMultiplier = isRtl ? -1 : 1;
      const nextPos = startPos - (dx / spread) * dirMultiplier;
      targetPosition.set(nextPos);

      lastX = t.clientX;
      lastTime = performance.now();
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (lock !== "horizontal") return;
      const endX = e.changedTouches[0]?.clientX ?? lastX;
      const dt = Math.max(16, performance.now() - lastTime);
      const velocity = (endX - lastX) / dt; // px per ms
      const dirMultiplier = isRtl ? -1 : 1;
      const momentumSteps = Math.max(
        -1.2,
        Math.min(1.2, -(velocity * 140) / spread)
      );
      const snapped = Math.round(
        targetPosition.get() + momentumSteps * dirMultiplier
      );
      targetPosition.set(snapped);
      lock = "none";
      setTimeout(() => {
        didSwipeRef.current = false;
      }, 120);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [targetPosition, spread, isRtl]);

  // Compute starting price per category from real catalog data
  const startingPrices = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      const catProducts = PRODUCTS.filter((p) => p.category === cat.slug);
      map[cat.slug] =
        catProducts.length > 0
          ? Math.min(...catProducts.map((p) => p.price))
          : 0;
    }
    return map;
  }, []);

  const activeCategory = CATEGORIES[activeIndex] ?? CATEGORIES[0];
  const locActive = getLocalizedCategory(activeCategory);
  const startPrice = startingPrices[activeCategory.slug] ?? 0;

  return (
    <section className="section-spacing bg-background w-full overflow-hidden">
      {/* Section Header */}
      <div className="container-electro">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="text-start">
            <h2 className="heading-section mb-2">{t.shopByCategory}</h2>
            <p className="body-text text-secondary/70">
              {t.shopByCategoryDesc}
            </p>
          </div>
          <Link
            href="/shop"
            className="button-text inline-flex items-center gap-1.5 text-primary hover:underline shrink-0"
          >
            <span>{t.allCategories}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>

      {/* Full-Width 3D Carousel Stage (No Arrows, No Pagination) */}
      <div
        ref={stageRef}
        onClickCapture={(e) => {
          if (didSwipeRef.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        className="relative w-full h-[250px] sm:h-[290px] lg:h-[340px] select-none touch-pan-y"
        style={{ perspective: 1200 }}
      >
        {CATEGORIES.map((category, idx) => {
          const locCat = getLocalizedCategory(category);
          return (
            <CategoryStageItem
              key={category.slug}
              category={category}
              index={idx}
              total={CATEGORIES.length}
              activeFloat={smoothFloat}
              localizedName={locCat.name}
              isRtl={isRtl}
              spread={spread}
              prefersReduced={prefersReduced}
              onHoverCenter={handleHoverCenter}
            />
          );
        })}
      </div>

      {/* Centered Focused Category Info + Pill CTA */}
      <div className="container-electro mt-4 flex flex-col items-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory.slug}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col items-center space-y-3"
          >
            <h3 className="heading-section">{locActive.name}</h3>

            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-surface border border-border px-4 py-1.5">
              <span className="small-text text-secondary/75 max-w-xs truncate">
                {locActive.description}
              </span>
              {startPrice > 0 && (
                <span className="small-text font-semibold text-primary">
                  {language === "ar"
                    ? `تبدأ من ${formatLocalizedPrice(startPrice)}`
                    : `from ${formatLocalizedPrice(startPrice)}`}
                </span>
              )}
            </div>

            <div className="pt-1">
              <Link
                href={`/category/${activeCategory.slug}`}
                className="btn-secondary rounded-full px-7 py-3"
              >
                <span>
                  {language === "ar"
                    ? `تسوق ${locActive.name}`
                    : `Shop ${locActive.name}`}
                </span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
