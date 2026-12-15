"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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
  isCompact: boolean;
  prefersReduced: boolean | null;
}

function CategoryStageItem({
  category,
  index,
  total,
  activeFloat,
  localizedName,
  isRtl,
  isCompact,
  prefersReduced,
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
  const spread = isCompact ? 155 : 235;

  const x = useTransform(offset, (o) => o * spread * dirMultiplier);
  const z = useTransform(offset, (o) => -Math.abs(o) * (isCompact ? 90 : 130));
  const rotateY = useTransform(
    offset,
    (o) => Math.max(-38, Math.min(38, -o * 17 * dirMultiplier))
  );
  const rotateX = useTransform(offset, (o) => Math.min(8, Math.abs(o) * 2.5));
  const scale = useTransform(offset, (o) =>
    Math.max(0.52, 1 - Math.abs(o) * 0.2)
  );
  const opacity = useTransform(offset, (o) => {
    const abs = Math.abs(o);
    if (abs > 2.45) return 0;
    return Math.max(0.28, 1 - abs * 0.3);
  });
  const zIndex = useTransform(offset, (o) => Math.round(20 - Math.abs(o) * 4));
  const pointerEvents = useTransform(offset, (o) =>
    Math.abs(o) > 2.35 ? "none" : "auto"
  );

  return (
    <motion.div
      style={{
        x: prefersReduced ? index * 0 : x,
        z: prefersReduced ? 0 : z,
        rotateY: prefersReduced ? 0 : rotateY,
        rotateX: prefersReduced ? 0 : rotateX,
        scale: prefersReduced ? 1 : scale,
        opacity,
        zIndex,
        pointerEvents,
        transformStyle: "preserve-3d",
      }}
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
  const sectionRef = useRef<HTMLElement>(null);

  const [isCompact, setIsCompact] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualOffset, setManualOffset] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Mouse-wheel scroll-driven 3D progression
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    mass: 0.55,
  });

  const scrollFloat = useTransform(
    smoothProgress,
    [0.12, 0.88],
    [0, CATEGORIES.length - 1]
  );

  // Combine scroll progression with optional manual step offset
  const combinedFloat = useTransform(
    scrollFloat,
    (val) => val + manualOffset
  );

  useMotionValueEvent(combinedFloat, "change", (latest) => {
    const total = CATEGORIES.length;
    const wrapped = ((Math.round(latest) % total) + total) % total;
    setActiveIndex(wrapped);
  });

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

  const stepCategory = (delta: number) => {
    setManualOffset((prev) => prev + delta);
  };

  return (
    <section
      ref={sectionRef}
      className="section-spacing bg-background overflow-hidden"
    >
      <div className="container-electro">
        {/* Section Header */}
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

        {/* 3D Scroll-Driven Perspective Stage */}
        <div
          className="relative mx-auto w-full h-[250px] sm:h-[290px] lg:h-[340px]"
          style={{ perspective: 1200 }}
        >
          {/* Prev / Next Stage Controls */}
          <button
            type="button"
            onClick={() => stepCategory(isRtl ? 1 : -1)}
            aria-label="Previous category"
            className="hidden sm:flex absolute start-0 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full border border-border bg-background/95 text-secondary shadow-sm hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => stepCategory(isRtl ? -1 : 1)}
            aria-label="Next category"
            className="hidden sm:flex absolute end-0 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full border border-border bg-background/95 text-secondary shadow-sm hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {CATEGORIES.map((category, idx) => {
            const locCat = getLocalizedCategory(category);
            return (
              <CategoryStageItem
                key={category.slug}
                category={category}
                index={idx}
                total={CATEGORIES.length}
                activeFloat={combinedFloat}
                localizedName={locCat.name}
                isRtl={isRtl}
                isCompact={isCompact}
                prefersReduced={prefersReduced}
              />
            );
          })}
        </div>

        {/* Centered Focused Category Info + Pill CTA */}
        <div className="mt-4 flex flex-col items-center text-center">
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

          {/* Subtle Category Indicator Dots */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {CATEGORIES.map((cat, idx) => {
              const isActive = idx === activeIndex;
              const locCat = getLocalizedCategory(cat);
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => stepCategory(idx - activeIndex)}
                  aria-label={locCat.name}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-7 bg-primary"
                      : "w-2 bg-border hover:bg-secondary/40"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
