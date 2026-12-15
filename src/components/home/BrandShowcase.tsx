"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, Layers, Sparkles } from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { useLanguage } from "@/context/LanguageContext";

interface BrandCard3DProps {
  name: string;
  count: number;
  isSelected: boolean;
  index: number;
  enable3D: boolean;
  prefersReduced: boolean | null;
  onSelect: () => void;
  itemsLabel: string;
}

function BrandCard3D({
  name,
  count,
  isSelected,
  index,
  enable3D,
  prefersReduced,
  onSelect,
  itemsLabel,
}: BrandCard3DProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const springCfg = { stiffness: 220, damping: 24, mass: 0.6 };
  const smoothX = useSpring(rawX, springCfg);
  const smoothY = useSpring(rawY, springCfg);
  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!enable3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    rawX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    rawY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
  };

  const handleMouseLeave = () => {
    rawX.set(0.5);
    rawY.set(0.5);
  };

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.03, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: enable3D ? 800 : undefined }}
      className="shrink-0 w-36 sm:w-auto snap-start"
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={onSelect}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          enable3D
            ? { rotateX, rotateY, transformStyle: "preserve-3d" }
            : undefined
        }
        whileHover={
          prefersReduced
            ? undefined
            : {
                y: -4,
                scale: 1.02,
                transition: { type: "spring", stiffness: 280, damping: 22 },
              }
        }
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        aria-pressed={isSelected}
        className={`relative w-full rounded-2xl border p-4 text-start transition-colors cursor-pointer will-change-transform ${
          isSelected
            ? "border-primary bg-accent shadow-md"
            : "border-border bg-surface hover:border-secondary/35 hover:bg-background"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl font-display text-sm font-semibold transition-colors ${
              isSelected
                ? "bg-primary text-background"
                : "bg-background text-secondary border border-border"
            }`}
          >
            {initials}
          </span>
          <span
            className={`label-text rounded-full px-2 py-0.5 ${
              isSelected
                ? "bg-primary/15 text-primary"
                : "bg-background text-secondary/65 border border-border"
            }`}
          >
            {count}
          </span>
        </div>

        <p
          className={`product-title truncate ${
            isSelected ? "text-primary" : "text-secondary"
          }`}
        >
          {name}
        </p>
        <p className="small-text text-secondary/60">
          {count} {itemsLabel}
        </p>
      </motion.button>
    </motion.div>
  );
}

export function BrandShowcase() {
  const { language, t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [canHover3D, setCanHover3D] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<string>("ALL");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover3D(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const enable3D = canHover3D && !prefersReduced;

  // Dynamically derive all brands & counts from actual PRODUCTS data
  const brandEntries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of PRODUCTS) {
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const filteredProducts = useMemo(() => {
    if (selectedBrand === "ALL") {
      return PRODUCTS.slice(0, 8);
    }
    return PRODUCTS.filter((p) => p.brand === selectedBrand);
  }, [selectedBrand]);

  const itemsLabel = language === "ar" ? "منتج" : "items";

  return (
    <section className="section-spacing bg-background border-t border-border overflow-hidden">
      <div className="container-electro space-y-8">
        {/* Section Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="text-start">
            <span className="label-text inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-primary border border-primary/20 mb-2.5">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {language === "ar" ? "تسوق حسب العلامة" : "Official Brands"}
              </span>
            </span>
            <h2 className="heading-section mb-2">
              {language === "ar" ? "تسوق حسب العلامة التجارية" : "Shop by Brand"}
            </h2>
            <p className="body-text text-secondary/70">
              {language === "ar"
                ? "اختر علامتك التجارية المفضلة لاستعراض أجهزتها الأصلية."
                : "Select any official brand to explore its curated lineup and availability."}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedBrand("ALL")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 small-text font-semibold transition-colors cursor-pointer ${
                selectedBrand === "ALL"
                  ? "bg-secondary border-secondary text-background"
                  : "bg-surface border-border text-secondary hover:border-secondary"
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>{language === "ar" ? "جميع العلامات" : "All Brands"}</span>
            </button>

            <Link
              href={
                selectedBrand === "ALL"
                  ? "/shop"
                  : `/search?q=${encodeURIComponent(selectedBrand)}`
              }
              className="button-text inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <span>{t.viewAll}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </motion.div>

        {/* Brand Cards: Horizontal swipe on mobile, balanced grid on tablet/laptop/desktop */}
        <div className="flex sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-2 sm:pb-0">
          {brandEntries.map((brand, idx) => (
            <BrandCard3D
              key={brand.name}
              name={brand.name}
              count={brand.count}
              isSelected={selectedBrand === brand.name}
              index={idx}
              enable3D={enable3D}
              prefersReduced={prefersReduced}
              onSelect={() => setSelectedBrand(brand.name)}
              itemsLabel={itemsLabel}
            />
          ))}
        </div>

        {/* Dynamic Brand Products Showcase */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between gap-4 mb-6 text-start">
            <h3 className="heading-card">
              {selectedBrand === "ALL"
                ? language === "ar"
                  ? "منتجات من جميع العلامات"
                  : "Featured Across All Brands"
                : language === "ar"
                  ? `منتجات ${selectedBrand}`
                  : `${selectedBrand} Products`}
            </h3>
            <span className="small-text text-secondary/65">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? t.itemSingular : t.itemsPlural}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedBrand}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
                  <p className="heading-sub">{t.noMatchingTitle}</p>
                  <button
                    type="button"
                    onClick={() => setSelectedBrand("ALL")}
                    className="btn-primary py-2.5 px-5"
                  >
                    {language === "ar" ? "عرض جميع العلامات" : "View All Brands"}
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
