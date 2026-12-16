"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Eye, GitCompareArrows, Heart, Loader2, ShoppingBag, Star, Check } from "lucide-react";
import { Product } from "@/types/store";
import { getDiscountPercent } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

interface ProductCardProps {
  product: Product;
  showQuickView?: boolean;
  onCompare?: (product: Product) => void;
  isCompared?: boolean;
}

export function ProductCard({
  product,
  showQuickView = true,
  onCompare,
  isCompared = false,
}: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView, showToast } =
    useStore();
  const { language, t, formatLocalizedPrice, getLocalizedProduct } =
    useLanguage();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [heartPulse, setHeartPulse] = useState(0);
  const [canHover3D, setCanHover3D] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover3D(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const enable3D = canHover3D && !prefersReduced;

  // Motion values for zero-rerender 3D tilt and dynamic lighting
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);

  const springConfig = { stiffness: 240, damping: 24, mass: 0.6 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [5.5, -5.5]);
  const rotateY = useTransform(smoothX, [0, 1], [-5.5, 5.5]);

  const lightX = useTransform(smoothX, [0, 1], [0, 100]);
  const lightY = useTransform(smoothY, [0, 1], [0, 100]);
  const dynamicSheen = useMotionTemplate`radial-gradient(280px circle at ${lightX}% ${lightY}%, rgba(250, 250, 248, 0.32), rgba(247, 90, 19, 0.05) 45%, transparent 75%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!enable3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    rawX.set(Math.max(0, Math.min(1, x)));
    rawY.set(Math.max(0, Math.min(1, y)));
  };

  const handleMouseEnter = () => {
    if (enable3D) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rawX.set(0.5);
    rawY.set(0.5);
  };

  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const loc = getLocalizedProduct(product);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock || isAdding || justAdded) return;

    setIsAdding(true);
    const t1 = setTimeout(() => {
      addToCart(product.id, 1);
      showToast(
        language === "ar"
          ? "تمت إضافة المنتج إلى السلة بنجاح!"
          : "Product added to cart successfully!"
      );
      setIsAdding(false);
      setJustAdded(true);

      const t2 = setTimeout(() => {
        setJustAdded(false);
      }, 1500);
      timersRef.current.push(t2);
    }, 200);
    timersRef.current.push(t1);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartPulse((p) => p + 1);
    toggleWishlist(product.id);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onCompare?.(product);
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: enable3D ? 1000 : undefined }}
      className="h-full"
    >
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          enable3D
            ? {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
        whileHover={
          prefersReduced
            ? undefined
            : {
                y: -6,
                scale: 1.012,
                transition: { type: "spring", stiffness: 280, damping: 22 },
              }
        }
        whileTap={prefersReduced ? undefined : { scale: 0.99 }}
        className="product-card group relative flex flex-col overflow-visible h-full will-change-transform"
      >
        {/* Subtle Dynamic Lighting Overlay (Desktop 3D Hover) */}
        {enable3D && (
          <motion.div
            aria-hidden="true"
            style={{ background: dynamicSheen }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
          />
        )}

        {/* Image Container */}
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-t-[calc(var(--radius-lg)-1px)] bg-surface">
          <Link
            href={`/product/${product.slug}`}
            className="block h-full w-full"
            aria-label={loc.name}
          >
            <motion.div
              className="relative h-full w-full"
              animate={
                prefersReduced
                  ? undefined
                  : {
                      y: [0, -3, 0],
                    }
              }
              transition={
                prefersReduced
                  ? undefined
                  : {
                      duration: 4.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              whileHover={
                prefersReduced
                  ? undefined
                  : {
                      scale: 1.06,
                      transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                    }
              }
            >
              <Image
                src={product.image}
                alt={loc.name}
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw"
                className="object-cover"
              />
            </motion.div>
          </Link>

          {/* Top Start Badges */}
          <div className="absolute top-3 start-3 z-20 flex flex-wrap items-center gap-1.5 pointer-events-none">
            {discount > 0 && (
              <span className="label-text rounded-full bg-accent px-2.5 py-1 text-primary border border-primary/20">
                -{discount}%
              </span>
            )}
            {product.isNewArrival && (
              <span className="label-text rounded-full bg-secondary px-2.5 py-1 text-background">
                {t.newBadge}
              </span>
            )}
          </div>

          {/* Top End Actions */}
          <div className="absolute top-3 end-3 z-20 flex flex-col gap-2">
            <motion.button
              whileHover={prefersReduced ? undefined : { scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.88 }}
              type="button"
              onClick={handleWishlist}
              aria-label={t.wishlist}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer ${
                wishlisted
                  ? "bg-background/95 border-red-500/40 text-red-500"
                  : "bg-background/95 border-border text-secondary hover:border-red-500/50 hover:text-red-500"
              }`}
            >
              <AnimatePresence>
                {heartPulse > 0 && wishlisted && !prefersReduced && (
                  <motion.span
                    key={`pulse-${heartPulse}`}
                    initial={{ scale: 0.7, opacity: 0.75 }}
                    animate={{ scale: 1.7, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-red-500"
                  />
                )}
              </AnimatePresence>
              <motion.span
                key={`heart-${heartPulse}-${wishlisted}`}
                initial={
                  prefersReduced || heartPulse === 0
                    ? false
                    : { scale: 0.7 }
                }
                animate={
                  prefersReduced
                    ? undefined
                    : heartPulse > 0
                      ? { scale: [1, 1.35, 0.92, 1] }
                      : { scale: 1 }
                }
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex items-center justify-center"
              >
                <Heart
                  className={`h-4 w-4 transition-colors duration-200 ${
                    wishlisted ? "fill-red-500 text-red-500" : ""
                  }`}
                />
              </motion.span>
            </motion.button>

            {showQuickView && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={handleQuickView}
                aria-label={loc.name}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/95 text-secondary transition-colors hover:border-secondary hover:bg-secondary hover:text-background cursor-pointer opacity-100 md:opacity-0 md:group-hover:opacity-100"
              >
                <Eye className="h-4 w-4" />
              </motion.button>
            )}

            {onCompare && (
              <div className="relative group/compare">
                <motion.button
                  whileHover={prefersReduced ? undefined : { scale: 1.08 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                  type="button"
                  onClick={handleCompare}
                  aria-label={language === "ar" ? "مقارنة" : "Compare"}
                  aria-pressed={isCompared}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 ${
                    isCompared
                      ? "border-primary bg-primary text-background shadow-sm"
                      : "border-border bg-background/95 text-secondary hover:border-primary hover:bg-accent hover:text-primary"
                  }`}
                >
                  <GitCompareArrows className="h-4 w-4" />
                </motion.button>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-1/2 end-full me-2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-secondary px-2.5 py-1 text-[11px] font-medium text-background opacity-0 shadow-sm transition-opacity duration-150 group-hover/compare:opacity-100"
                >
                  {language === "ar" ? "مقارنة" : "Compare"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="relative z-20 flex flex-1 flex-col p-4 sm:p-5 text-start">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="small-text text-secondary/60 font-medium">
              {product.brand}
            </span>
            <span
              className={`small-text font-medium ${
                product.inStock ? "text-secondary/70" : "text-primary"
              }`}
            >
              {product.inStock
                ? product.stockCount <= 5
                  ? t.onlyLeft.replace("{count}", String(product.stockCount))
                  : t.inStock
                : t.outOfStock}
            </span>
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="product-title line-clamp-2 min-h-[2.65em] hover:text-primary transition-colors mb-2"
          >
            {loc.name}
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-3">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" />
            <span className="small-text font-medium text-secondary">
              {product.rating.toFixed(1)}
            </span>
            <span className="small-text text-secondary/50">
              ({product.reviewCount})
            </span>
          </div>

          {/* Price + Action */}
          <div className="mt-auto pt-3 border-t border-border flex flex-col gap-3">
            <div className="flex items-baseline gap-2">
              <span className="price-text text-secondary">
                {formatLocalizedPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="small-text text-secondary/45 line-through">
                  {formatLocalizedPrice(product.originalPrice)}
                </span>
              )}
            </div>

            <motion.button
              whileHover={
                prefersReduced || !product.inStock ? undefined : { scale: 1.015 }
              }
              whileTap={
                prefersReduced || !product.inStock ? undefined : { scale: 0.97 }
              }
              type="button"
              onClick={handleAdd}
              disabled={!product.inStock || isAdding}
              aria-busy={isAdding}
              className={`w-full rounded-xl py-2.5 px-2.5 sm:px-4 button-text whitespace-nowrap flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm transition-colors duration-200 cursor-pointer ${
                justAdded
                  ? "bg-secondary text-background"
                  : "bg-primary text-background hover:bg-primary/90 disabled:opacity-60"
              }`}
            >
              {isAdding ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 animate-spin" />
                  <span className="whitespace-nowrap">
                    {product.inStock ? t.addToCart : t.unavailable}
                  </span>
                </>
              ) : justAdded ? (
                <motion.span
                  initial={prefersReduced ? false : { scale: 0.85, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>{t.addedToCart}</span>
                </motion.span>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span className="whitespace-nowrap">
                    {product.inStock ? t.addToCart : t.unavailable}
                  </span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
