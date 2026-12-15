"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Eye, Heart, ShoppingBag, Star, Check } from "lucide-react";
import { Product } from "@/types/store";
import { getDiscountPercent } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

interface ProductCardProps {
  product: Product;
  showQuickView?: boolean;
}

export function ProductCard({ product, showQuickView = true }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore();
  const { t, formatLocalizedPrice, getLocalizedProduct } = useLanguage();
  const [justAdded, setJustAdded] = useState(false);
  const [canHover3D, setCanHover3D] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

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
    addToCart(product.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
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
        className="product-card group relative flex flex-col overflow-hidden h-full will-change-transform"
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
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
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
              whileTap={{ scale: 0.88 }}
              type="button"
              onClick={handleWishlist}
              aria-label={t.wishlist}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                wishlisted
                  ? "bg-primary border-primary text-background"
                  : "bg-background/95 border-border text-secondary hover:border-primary hover:text-primary"
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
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
            className="product-title line-clamp-2 hover:text-primary transition-colors mb-2"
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
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              type="button"
              onClick={handleAdd}
              disabled={!product.inStock}
              className={`w-full rounded-xl py-2.5 px-4 button-text flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                justAdded
                  ? "bg-secondary text-background"
                  : "bg-primary text-background hover:bg-primary/90 disabled:opacity-50"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t.added}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>{product.inStock ? t.addToCart : t.unavailable}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
