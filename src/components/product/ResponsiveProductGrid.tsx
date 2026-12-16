"use client";

import React, { useRef } from "react";
import { Product } from "@/types/store";
import { ProductCard } from "@/components/product/ProductCard";
import { useLanguage } from "@/context/LanguageContext";

interface ResponsiveProductGridProps {
  products: Product[];
}

export function ResponsiveProductGrid({ products }: ResponsiveProductGridProps) {
  const { isRtl } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number; scrollLeft: number } | null>(
    null
  );

  // One-card-at-a-time controlled swipe on mobile & tablet (< 1024px)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    const t = e.touches[0];
    if (!t || !trackRef.current) return;
    touchStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      scrollLeft: trackRef.current.scrollLeft,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (
      typeof window === "undefined" ||
      window.innerWidth >= 1024 ||
      !touchStartRef.current ||
      !trackRef.current
    ) {
      return;
    }

    const t = e.changedTouches[0];
    if (!t) return;

    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    const startScrollLeft = touchStartRef.current.scrollLeft;
    touchStartRef.current = null;

    // Only step when the user made a clear horizontal swipe
    if (Math.abs(dx) < 35 || Math.abs(dx) <= Math.abs(dy)) return;

    const el = trackRef.current;
    const firstCard = el.firstElementChild as HTMLElement | null;
    if (!firstCard) return;

    const gap = window.innerWidth >= 640 ? 16 : 12;
    const stepPx = firstCard.offsetWidth + gap;
    const dir = (dx < 0 ? 1 : -1) * (isRtl ? -1 : 1);
    const currentIndex = Math.round(startScrollLeft / stepPx);
    const nextIndex = Math.max(
      0,
      Math.min(products.length - 1, currentIndex + dir)
    );

    el.scrollTo({
      left: nextIndex * stepPx,
      behavior: "smooth",
    });
  };

  return (
    <div
      ref={trackRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="electro-responsive-product-grid flex lg:grid flex-nowrap lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 pb-5 lg:pb-0 overflow-x-auto lg:overflow-visible snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-x touch-pan-y"
    >
      {products.map((product, index) => (
        <div
          key={product.id}
          className={`shrink-0 snap-start snap-always w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-2rem)/3)] lg:w-auto min-w-0 transition-transform duration-300 ${
            index % 2 === 1
              ? "translate-y-2.5 sm:translate-y-3 lg:translate-y-0"
              : "translate-y-0"
          }`}
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
