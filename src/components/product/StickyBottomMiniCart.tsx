"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  X,
} from "lucide-react";
import { CartItem, Product } from "@/types/store";
import { getProductById } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

interface StickyBottomMiniCartProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product;
  localizedName?: string;
  cartItem?: CartItem;
  thumbnailUrl?: string;
  unitPrice?: number;
  maxStock?: number;
  onUpdateQuantity?: (nextQty: number) => void;
}

export function StickyBottomMiniCart({
  isOpen,
  onClose,
}: StickyBottomMiniCartProps) {
  const { cart, cartCount, cartSubtotal, removeFromCart } = useStore();
  const { language, formatLocalizedPrice, getLocalizedProduct } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isAr = language === "ar";

  const [mounted, setMounted] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const showBar = mounted && isOpen && cart.length > 0;

  const updateScrollButtons = useCallback(() => {
    const el = rowRef.current;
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
    if (!showBar) return;
    const raf = requestAnimationFrame(updateScrollButtons);
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [showBar, cart.length, updateScrollButtons]);

  const slideRow = (direction: "prev" | "next") => {
    const el = rowRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.75));
    const rtlFactor = isAr ? -1 : 1;
    el.scrollBy({
      left: (direction === "next" ? step : -step) * rtlFactor,
      behavior: "smooth",
    });
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {showBar && (
        <motion.div
          key="sticky-bottom-mini-cart"
          role="region"
          aria-live="polite"
          aria-label={isAr ? "ملخص السلة" : "Mini Cart Summary"}
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: "100%" }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: "100%" }
          }
          transition={{
            duration: prefersReduced ? 0.01 : 0.28,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="electro-mini-cart fixed inset-x-0 bottom-0 z-[70] pointer-events-none px-0 sm:px-6 pb-0 sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="pointer-events-auto mx-auto max-w-5xl rounded-t-2xl sm:rounded-2xl border border-border bg-background shadow-[0_-10px_35px_rgba(23,23,23,0.12)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5 space-y-2.5">
            {/* Compact Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span className="text-xs font-semibold text-secondary truncate">
                  {isAr
                    ? "تمت الإضافة إلى السلة بنجاح"
                    : "Added to Cart Successfully"}
                </span>
                <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-primary border border-primary/20 shrink-0">
                  {cartCount} {isAr ? "منتج" : cartCount === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="price text-xs sm:text-sm text-secondary whitespace-nowrap">
                  {formatLocalizedPrice(cartSubtotal)}
                </span>
                <Link
                  href="/cart"
                  className="btn-primary inline-flex items-center gap-1.5 py-1.5 px-3 sm:px-3.5 text-xs whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                  <span>{isAr ? "عرض السلة" : "View Cart"}</span>
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={isAr ? "إغلاق السلة المصغرة" : "Close mini cart"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-secondary hover:border-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Single Horizontal Row of Product Cards (max 3 visible at once) */}
            <div className="relative flex items-center gap-1.5">
              {cart.length > 3 && (
                <button
                  type="button"
                  onClick={() => slideRow("prev")}
                  disabled={!canScrollPrev}
                  aria-label={isAr ? "السابق" : "Previous cart items"}
                  className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-secondary hover:border-primary hover:text-primary disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                </button>
              )}

              <div
                ref={rowRef}
                onScroll={updateScrollButtons}
                className="flex flex-1 flex-nowrap items-stretch gap-2.5 overflow-x-auto snap-x snap-mandatory touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {cart.map((item) => {
                  const prod = getProductById(item.productId);
                  if (!prod) return null;
                  const loc = getLocalizedProduct(prod);
                  const variationImg = item.colorId
                    ? prod.colorVariations?.find((v) => v.id === item.colorId)
                        ?.image
                    : undefined;
                  const thumb = variationImg ?? prod.image;
                  const itemUnitPrice = item.unitPrice ?? prod.price;

                  return (
                    <div
                      key={`${item.productId}-${item.colorId ?? "default"}-${item.editionId ?? "std"}`}
                      className="shrink-0 snap-start w-[225px] sm:w-[calc((100%-1.25rem)/3)] flex items-center gap-2.5 rounded-xl border border-border bg-surface/65 p-2 transition-colors hover:border-secondary/25 hover:bg-background"
                    >
                      <Link
                        href={`/product/${prod.slug}`}
                        className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-background"
                      >
                        <Image
                          src={thumb}
                          alt={loc.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1 text-start">
                        <Link
                          href={`/product/${prod.slug}`}
                          className="product-title block text-xs text-secondary hover:text-primary transition-colors truncate"
                        >
                          {loc.name}
                        </Link>
                        <div className="flex items-center gap-1.5 text-[11px] text-secondary/70 mt-0.5">
                          <span className="font-semibold text-secondary whitespace-nowrap">
                            {formatLocalizedPrice(itemUnitPrice * item.quantity)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">
                            {isAr
                              ? `الكمية: ${item.quantity}`
                              : `Qty: ${item.quantity}`}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(
                            item.productId,
                            item.colorId,
                            item.editionId
                          )
                        }
                        aria-label={`${isAr ? "إزالة" : "Remove"} ${loc.name}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-secondary/70 hover:border-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {cart.length > 3 && (
                <button
                  type="button"
                  onClick={() => slideRow("next")}
                  disabled={!canScrollNext}
                  aria-label={isAr ? "التالي" : "Next cart items"}
                  className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-secondary hover:border-primary hover:text-primary disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
