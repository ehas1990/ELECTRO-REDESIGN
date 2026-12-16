"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Product } from "@/types/store";
import { ProductCard } from "@/components/product/ProductCard";
import { useLanguage } from "@/context/LanguageContext";

interface ResponsiveProductGridProps {
  products: Product[];
}

export function ResponsiveProductGrid({ products }: ResponsiveProductGridProps) {
  const { isRtl } = useLanguage();
  const prefersReduced = useReducedMotion();

  const [viewportMode, setViewportMode] = useState<
    "mobile" | "tablet" | "desktop"
  >("desktop");
  const [startIndex, setStartIndex] = useState(0);
  const [swapState, setSwapState] = useState<{
    enteringProductId: string | null;
    direction: 1 | -1;
  }>({ enteringProductId: null, direction: 1 });

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w < 640) setViewportMode("mobile");
      else if (w < 1024) setViewportMode("tablet");
      else setViewportMode("desktop");
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const visibleCount =
    viewportMode === "mobile"
      ? 2
      : viewportMode === "tablet"
        ? 3
        : products.length;

  const maxStart = Math.max(0, products.length - visibleCount);

  useEffect(() => {
    setStartIndex((prev) => Math.min(prev, maxStart));
  }, [maxStart]);

  const displayedProducts =
    viewportMode === "desktop"
      ? products
      : products.slice(startIndex, startIndex + visibleCount);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (viewportMode === "desktop") return;
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (viewportMode === "desktop" || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    if (!t) return;

    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 35 || Math.abs(dx) <= Math.abs(dy)) return;

    const dir = ((dx < 0 ? 1 : -1) * (isRtl ? -1 : 1)) as 1 | -1;
    const nextStart = Math.max(0, Math.min(maxStart, startIndex + dir));
    if (nextStart === startIndex) return;

    // Only the single newly entered product card animates on swap
    const enteringIdx = dir > 0 ? nextStart + visibleCount - 1 : nextStart;
    const enteringProd = products[enteringIdx];

    setSwapState({
      enteringProductId: enteringProd?.id ?? null,
      direction: dir,
    });
    setStartIndex(nextStart);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="electro-responsive-product-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 items-stretch overflow-visible touch-pan-y"
    >
      {displayedProducts.map((product) => {
        const isEntering =
          viewportMode !== "desktop" &&
          swapState.enteringProductId === product.id;

        return (
          <motion.div
            key={product.id}
            initial={
              isEntering && !prefersReduced
                ? { opacity: 0, x: swapState.direction * 24 }
                : false
            }
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: prefersReduced ? 0.01 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="h-full min-w-0 overflow-visible"
          >
            <ProductCard product={product} />
          </motion.div>
        );
      })}
    </div>
  );
}
