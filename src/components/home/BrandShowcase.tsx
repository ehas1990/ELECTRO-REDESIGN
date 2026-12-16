"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { useLanguage } from "@/context/LanguageContext";

export function BrandShowcase() {
  const { language } = useLanguage();
  const isAr = language === "ar";

  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const scrollStartLeftRef = useRef(0);
  const movedDistanceRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  // Dynamically derive all existing brands from PRODUCTS without adding or removing any
  const brandNames = useMemo(() => {
    const unique = new Set<string>();
    for (const p of PRODUCTS) {
      unique.add(p.brand);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, []);

  const updateScrollArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setCanScrollPrev(false);
      setCanScrollNext(false);
      return;
    }
    const absLeft = Math.abs(el.scrollLeft);
    setCanScrollPrev(absLeft > 4);
    setCanScrollNext(absLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener("resize", updateScrollArrows);
    return () => window.removeEventListener("resize", updateScrollArrows);
  }, [updateScrollArrows, brandNames.length]);

  const slideBy = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.65));
    const rtlFactor = isAr ? -1 : 1;
    const delta = (direction === "next" ? step : -step) * rtlFactor;
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  // Smooth desktop mouse-drag sliding
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el || e.button !== 0) return;
    isDraggingRef.current = true;
    movedDistanceRef.current = 0;
    dragStartXRef.current = e.pageX;
    scrollStartLeftRef.current = el.scrollLeft;
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !trackRef.current) return;
    const dx = e.pageX - dragStartXRef.current;
    movedDistanceRef.current = Math.max(movedDistanceRef.current, Math.abs(dx));
    trackRef.current.scrollLeft = scrollStartLeftRef.current - dx;
  };

  const stopDragging = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const handleCardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (movedDistanceRef.current > 6) {
      e.preventDefault();
      movedDistanceRef.current = 0;
    }
  };

  return (
    <section className="section-spacing bg-background border-t border-border overflow-x-clip">
      <div className="container-electro space-y-6">
        {/* Section Heading matching reference + clean slider controls */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-start">
            <span
              aria-hidden="true"
              className="relative inline-block h-4 w-4 shrink-0"
            >
              <span className="absolute top-0 end-0 h-2 w-2 rounded-[2px] bg-primary" />
              <span className="absolute bottom-0 start-0 h-2 w-2 rounded-[2px] bg-primary" />
            </span>
            <h2 className="heading-section text-secondary">
              {isAr ? "تسوق حسب العلامة التجارية" : "Shop by brand"}
            </h2>
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => slideBy("prev")}
              disabled={!canScrollPrev}
              aria-label={isAr ? "السابق" : "Previous brands"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-secondary transition-colors hover:border-secondary disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => slideBy("next")}
              disabled={!canScrollNext}
              aria-label={isAr ? "التالي" : "Next brands"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-secondary transition-colors hover:border-secondary disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Horizontal Sliding Brand Carousel */}
        <div
          ref={trackRef}
          role="region"
          aria-label={isAr ? "شريط العلامات التجارية" : "Brand carousel"}
          onScroll={updateScrollArrows}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          className={`flex items-stretch gap-3 sm:gap-3.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-x select-none ${
            isDragging
              ? "cursor-grabbing snap-none"
              : "cursor-grab snap-x snap-mandatory scroll-smooth"
          }`}
        >
          {brandNames.map((brand) => (
            <Link
              key={brand}
              href={`/shop?brand=${encodeURIComponent(brand)}`}
              onClick={handleCardClick}
              draggable={false}
              className="shrink-0 snap-start flex h-[74px] sm:h-[84px] min-w-[136px] sm:min-w-[154px] items-center justify-center rounded-[20px] border border-border bg-background px-5 text-center text-secondary transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/25 hover:bg-surface/70"
            >
              <span className="font-display text-sm sm:text-[15px] font-semibold tracking-tight whitespace-nowrap">
                {brand}
              </span>
            </Link>
          ))}

          {/* Separate "All brands" card at the end */}
          <Link
            href="/shop"
            onClick={handleCardClick}
            draggable={false}
            className="shrink-0 snap-start flex h-[74px] sm:h-[84px] min-w-[136px] sm:min-w-[154px] items-center justify-center rounded-[20px] border border-transparent bg-surface px-5 text-center text-secondary transition-all duration-200 hover:-translate-y-0.5 hover:border-border"
          >
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
              {isAr ? "جميع العلامات" : "All brands"}
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
