"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  X,
  Star,
  Heart,
  ShoppingBag,
  ArrowRight,
  Minus,
  Plus,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { CATEGORIES, getDiscountPercent } from "@/data/catalog";

export function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();
  const { t, formatLocalizedPrice, getLocalizedProduct, getLocalizedCategory } =
    useLanguage();
  const [qty, setQty] = useState(1);

  if (!quickViewProduct) return null;

  const discount = getDiscountPercent(
    quickViewProduct.price,
    quickViewProduct.originalPrice
  );
  const wishlisted = isWishlisted(quickViewProduct.id);
  const loc = getLocalizedProduct(quickViewProduct);
  const catObj = CATEGORIES.find((c) => c.slug === quickViewProduct.category);
  const catName = catObj
    ? getLocalizedCategory(catObj).name
    : quickViewProduct.categoryName;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/50 backdrop-blur-xs"
        onClick={closeQuickView}
        role="dialog"
        aria-modal="true"
        aria-label={loc.name}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-background border border-border shadow-2xl grid grid-cols-1 md:grid-cols-2"
        >
          <button
            type="button"
            onClick={closeQuickView}
            aria-label="Close quick view"
            className="absolute top-4 end-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface text-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Image */}
          <div className="relative aspect-square bg-surface">
            <Image
              src={quickViewProduct.image}
              alt={loc.name}
              fill
              className="object-cover"
            />
            {discount > 0 && (
              <span className="label-text absolute top-4 start-4 rounded-full bg-accent px-3 py-1 text-primary border border-primary/20">
                {t.savePercent.replace("{percent}", String(discount))}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col p-6 sm:p-7 text-start">
            <span className="small-text font-medium text-primary mb-1">
              {quickViewProduct.brand} · {catName}
            </span>
            <h3 className="heading-card mb-2">{loc.name}</h3>

            <div className="flex items-center gap-2 mb-4">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="small-text font-medium">
                {quickViewProduct.rating.toFixed(1)}
              </span>
              <span className="small-text text-secondary/60">
                ({quickViewProduct.reviewCount} {t.reviewsLabel})
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 mb-4">
              <span className="heading-sub text-secondary">
                {formatLocalizedPrice(quickViewProduct.price)}
              </span>
              {quickViewProduct.originalPrice && (
                <span className="small-text text-secondary/45 line-through">
                  {formatLocalizedPrice(quickViewProduct.originalPrice)}
                </span>
              )}
            </div>

            <p className="body-text text-secondary/75 mb-5">
              {loc.shortDescription}
            </p>

            {/* Quantity & Add */}
            <div className="mt-auto space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-border bg-surface">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-secondary hover:text-primary cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center small-text font-medium">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(quickViewProduct.stockCount, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="p-2.5 text-secondary hover:text-primary cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewProduct.id, qty);
                    closeQuickView();
                  }}
                  className="btn-primary flex-1"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{t.addToCart}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  aria-label="Toggle wishlist"
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                    wishlisted
                      ? "border-primary bg-accent text-primary"
                      : "border-border text-secondary hover:border-secondary"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              <Link
                href={`/product/${quickViewProduct.slug}`}
                onClick={closeQuickView}
                className="flex items-center justify-center gap-1.5 small-text font-medium text-secondary hover:text-primary pt-2 transition-colors"
              >
                <span>{t.viewFullSpecs}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
