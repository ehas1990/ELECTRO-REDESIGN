"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  Check,
  GitCompareArrows,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Product } from "@/types/store";
import { PRODUCTS, getDiscountPercent } from "@/data/catalog";
import { useLanguage } from "@/context/LanguageContext";

export const MAX_COMPARE_PRODUCTS = 4;

interface ShopCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProducts: Product[];
  onAddProduct: (productId: string) => void;
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
}

export function ShopCompareModal({
  isOpen,
  onClose,
  selectedProducts,
  onAddProduct,
  onRemoveProduct,
  onClearAll,
}: ShopCompareModalProps) {
  const { language, formatLocalizedPrice, getLocalizedProduct } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isAr = language === "ar";

  const [viewMode, setViewMode] = useState<"select" | "compare">("select");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightDiffs, setHighlightDiffs] = useState(true);

  // Lock background scroll and handle Escape key while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Reset picker & fall back to selection view if fewer than 2 products remain
  useEffect(() => {
    if (!isOpen) {
      setPickerOpen(false);
      setSearchQuery("");
      setViewMode("select");
    }
  }, [isOpen]);

  useEffect(() => {
    if (viewMode === "compare" && selectedProducts.length < 2) {
      setViewMode("select");
    }
  }, [selectedProducts.length, viewMode]);

  const selectedIdSet = useMemo(
    () => new Set(selectedProducts.map((p) => p.id)),
    [selectedProducts]
  );

  const pickerProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter((p) => {
      const loc = getLocalizedProduct(p);
      return (
        p.name.toLowerCase().includes(q) ||
        loc.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, getLocalizedProduct]);

  const specKeys = useMemo(() => {
    const keys = new Set<string>();
    selectedProducts.forEach((p) => {
      Object.keys(p.specs || {}).forEach((k) => {
        if (k.toLowerCase() !== "warranty") keys.add(k);
      });
    });
    return Array.from(keys);
  }, [selectedProducts]);

  const isRowDifferent = (values: string[]) => {
    if (!highlightDiffs || values.length < 2) return false;
    return new Set(values).size > 1;
  };

  const labels = {
    title: isAr ? "مقارنة المنتجات" : "Compare Products",
    subtitle: isAr
      ? `تم اختيار ${selectedProducts.length} من ${MAX_COMPARE_PRODUCTS} منتجات`
      : `${selectedProducts.length} of ${MAX_COMPARE_PRODUCTS} products selected`,
    addAnother: isAr ? "إضافة منتج آخر" : "Add Another Product",
    hidePicker: isAr ? "إخفاء قائمة المنتجات" : "Hide Product List",
    compareAction: isAr ? "مقارنة المنتجات" : "Compare Products",
    backToSelection: isAr ? "العودة للاختيار" : "Back to Selection",
    clearAll: isAr ? "مسح الكل" : "Clear All",
    emptyTitle: isAr
      ? "لا توجد منتجات محددة للمقارنة"
      : "No products selected for comparison",
    emptyDesc: isAr
      ? "أضف ما يصل إلى 4 منتجات لمقارنة المواصفات والأسعار والتقييمات جنباً إلى جنب."
      : "Add up to 4 products to compare specifications, pricing, and ratings side by side.",
    searchPlaceholder: isAr
      ? "ابحث بالاسم أو العلامة التجارية..."
      : "Search by product name or brand...",
    added: isAr ? "تمت الإضافة" : "Added",
    maxReached: isAr
      ? "تم الوصول للحد الأقصى (4 منتجات)"
      : "Maximum of 4 products reached",
    minTwoHint: isAr
      ? "اختر منتجين على الأقل للمقارنة"
      : "Select at least 2 products to compare",
    highlightDiffs: isAr ? "تمييز الاختلافات" : "Highlight Differences",
    diffBadge: isAr ? "مختلف" : "Diff",
    brand: isAr ? "العلامة التجارية" : "Brand",
    price: isAr ? "السعر" : "Price",
    discount: isAr ? "الخصم" : "Discount",
    rating: isAr ? "التقييم" : "Rating",
    sku: "SKU",
    availability: isAr ? "التوفر" : "Availability",
    variations: isAr ? "الألوان / الخيارات" : "Variations",
    warranty: isAr ? "الضمان" : "Warranty",
    inStock: isAr ? "متوفر" : "In Stock",
    outOfStock: isAr ? "غير متوفر" : "Out of Stock",
    standard: isAr ? "قياسي" : "Standard",
    noDiscount: isAr ? "—" : "—",
    reviews: isAr ? "تقييم" : "reviews",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-secondary/50 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={labels.title}
        >
          <motion.div
            initial={
              prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }
            }
            transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary border border-primary/20">
                  <GitCompareArrows className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="heading-sub">{labels.title}</h2>
                  <p className="small-text text-secondary/70">{labels.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 small-text font-medium text-secondary/75 hover:border-secondary hover:text-secondary transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{labels.clearAll}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={isAr ? "إغلاق" : "Close compare modal"}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {viewMode === "select" ? (
                <>
                  {/* Selected Products Grid / Empty State */}
                  {selectedProducts.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-surface/70 p-8 sm:p-10 text-center space-y-4">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                        <GitCompareArrows className="h-6 w-6" />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="heading-card">{labels.emptyTitle}</h3>
                        <p className="body-text text-secondary/70 max-w-md mx-auto">
                          {labels.emptyDesc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPickerOpen(true)}
                        className="btn-primary inline-flex items-center gap-2"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{labels.addAnother}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {selectedProducts.map((product) => {
                        const loc = getLocalizedProduct(product);
                        const discount = getDiscountPercent(
                          product.price,
                          product.originalPrice
                        );
                        const topSpecs = Object.entries(product.specs || {}).slice(
                          0,
                          2
                        );

                        return (
                          <motion.div
                            key={product.id}
                            layout={!prefersReduced}
                            initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.18 }}
                            className="relative flex flex-col rounded-2xl border border-border bg-surface/50 p-4"
                          >
                            <button
                              type="button"
                              onClick={() => onRemoveProduct(product.id)}
                              aria-label={`${isAr ? "إزالة" : "Remove"} ${loc.name}`}
                              className="absolute top-3 end-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-secondary/75 hover:border-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>

                            <Link
                              href={`/product/${product.slug}`}
                              onClick={onClose}
                              className="relative mb-3 aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface"
                            >
                              <Image
                                src={product.image}
                                alt={loc.name}
                                fill
                                sizes="(max-width: 767px) 80vw, 25vw"
                                className="object-cover"
                              />
                              {discount > 0 && (
                                <span className="label-text absolute top-2 start-2 rounded-full bg-accent px-2 py-0.5 text-primary border border-primary/20">
                                  -{discount}%
                                </span>
                              )}
                            </Link>

                            <span className="small-text font-medium text-primary">
                              {product.brand}
                            </span>
                            <Link
                              href={`/product/${product.slug}`}
                              onClick={onClose}
                              className="product-title text-sm text-secondary hover:text-primary transition-colors line-clamp-2 mt-0.5 mb-2"
                            >
                              {loc.name}
                            </Link>

                            <div className="flex items-center justify-between gap-2 mb-3">
                              <div className="flex items-baseline gap-1.5">
                                <span className="price text-sm text-secondary">
                                  {formatLocalizedPrice(product.price)}
                                </span>
                                {product.originalPrice &&
                                  product.originalPrice > product.price && (
                                    <span className="small-text text-secondary/50 line-through">
                                      {formatLocalizedPrice(product.originalPrice)}
                                    </span>
                                  )}
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                                <span className="small-text font-medium">
                                  {product.rating.toFixed(1)}
                                </span>
                              </div>
                            </div>

                            {topSpecs.length > 0 && (
                              <div className="mt-auto space-y-1 border-t border-border pt-2.5">
                                {topSpecs.map(([k, v]) => (
                                  <div
                                    key={k}
                                    className="flex items-baseline justify-between gap-2 text-xs"
                                  >
                                    <span className="text-secondary/60 shrink-0">
                                      {k}:
                                    </span>
                                    <span className="text-secondary font-medium truncate text-end">
                                      {v}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        );
                      })}

                      {/* Add Another Product Slot Card */}
                      {selectedProducts.length < MAX_COMPARE_PRODUCTS && (
                        <button
                          type="button"
                          onClick={() => setPickerOpen((prev) => !prev)}
                          className="flex min-h-[220px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border bg-background p-4 text-secondary/75 hover:border-primary hover:bg-accent/40 hover:text-primary transition-colors cursor-pointer"
                        >
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-secondary border border-border">
                            <Plus className="h-5 w-5" />
                          </span>
                          <span className="small-text font-semibold">
                            {pickerOpen ? labels.hidePicker : labels.addAnother}
                          </span>
                          <span className="text-xs text-secondary/55">
                            {MAX_COMPARE_PRODUCTS - selectedProducts.length}{" "}
                            {isAr ? "متبقي" : "slots left"}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Add Another Product Picker */}
                  <AnimatePresence>
                    {pickerOpen && (
                      <motion.div
                        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? undefined : { opacity: 0, y: 8 }}
                        transition={{ duration: 0.18 }}
                        className="rounded-2xl border border-border bg-surface/60 p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-secondary/50" />
                            <input
                              type="search"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder={labels.searchPlaceholder}
                              aria-label={labels.searchPlaceholder}
                              className="input-field w-full ps-10 py-2 bg-background"
                            />
                          </div>
                          {selectedProducts.length >= MAX_COMPARE_PRODUCTS && (
                            <span className="label-text rounded-full bg-accent px-3 py-1.5 text-primary border border-primary/20">
                              {labels.maxReached}
                            </span>
                          )}
                        </div>

                        <div className="grid max-h-64 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto pe-1">
                          {pickerProducts.map((p) => {
                            const loc = getLocalizedProduct(p);
                            const alreadyAdded = selectedIdSet.has(p.id);
                            const limitReached =
                              selectedProducts.length >= MAX_COMPARE_PRODUCTS;
                            const disabled = alreadyAdded || limitReached;

                            return (
                              <button
                                key={p.id}
                                type="button"
                                disabled={disabled}
                                onClick={() => onAddProduct(p.id)}
                                className={`flex items-center gap-3 rounded-xl border p-2.5 text-start transition-colors ${
                                  alreadyAdded
                                    ? "border-primary/40 bg-accent/50 cursor-default"
                                    : limitReached
                                      ? "border-border bg-background/60 opacity-50 cursor-not-allowed"
                                      : "border-border bg-background hover:border-primary hover:bg-accent/30 cursor-pointer"
                                }`}
                              >
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface">
                                  <Image
                                    src={p.image}
                                    alt={loc.name}
                                    fill
                                    sizes="48px"
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[11px] font-medium text-primary truncate">
                                    {p.brand}
                                  </p>
                                  <p className="text-xs font-medium text-secondary truncate">
                                    {loc.name}
                                  </p>
                                  <p className="text-xs font-semibold text-secondary/80">
                                    {formatLocalizedPrice(p.price)}
                                  </p>
                                </div>
                                <span
                                  className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                                    alreadyAdded
                                      ? "bg-primary text-background inline-flex items-center gap-1"
                                      : "bg-surface text-secondary"
                                  }`}
                                >
                                  {alreadyAdded ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      <span>{labels.added}</span>
                                    </>
                                  ) : (
                                    <Plus className="h-3.5 w-3.5" />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                /* Structured Comparison Table View */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setViewMode("select")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 small-text font-medium text-secondary hover:border-secondary transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                        <span>{labels.backToSelection}</span>
                      </button>
                      {selectedProducts.length < MAX_COMPARE_PRODUCTS && (
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("select");
                            setPickerOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-accent px-3.5 py-2 small-text font-medium text-primary hover:bg-primary hover:text-background transition-colors cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>{labels.addAnother}</span>
                        </button>
                      )}
                    </div>

                    <label className="inline-flex items-center gap-2 small-text font-medium text-secondary cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={highlightDiffs}
                        onChange={(e) => setHighlightDiffs(e.target.checked)}
                        className="h-4 w-4 accent-[#F75A13] rounded cursor-pointer"
                      />
                      <span>{labels.highlightDiffs}</span>
                    </label>
                  </div>

                  <div className="overflow-x-auto overscroll-x-contain rounded-2xl border border-border bg-background">
                    <table className="w-full min-w-[600px] border-separate border-spacing-0 text-start">
                      <thead>
                        <tr className="bg-surface">
                          <th className="sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] bg-surface p-3.5 sm:p-4 text-start small-text font-semibold text-secondary/75 align-top border-b border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)]">
                            {isAr ? "المواصفة" : "Specification"}
                          </th>
                          {selectedProducts.map((product) => {
                            const loc = getLocalizedProduct(product);
                            return (
                              <th
                                key={product.id}
                                className="min-w-[185px] sm:min-w-[200px] bg-surface/70 p-3.5 sm:p-4 text-start align-top border-b border-e last:border-e-0 border-border"
                              >
                                <div className="relative flex flex-col gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() => onRemoveProduct(product.id)}
                                    aria-label={`${isAr ? "إزالة" : "Remove"} ${loc.name}`}
                                    className="absolute top-0 end-0 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-secondary/70 hover:border-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                  <Link
                                    href={`/product/${product.slug}`}
                                    onClick={onClose}
                                    className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-background border border-border"
                                  >
                                    <Image
                                      src={product.image}
                                      alt={loc.name}
                                      fill
                                      sizes="220px"
                                      className="object-cover"
                                    />
                                  </Link>
                                  <Link
                                    href={`/product/${product.slug}`}
                                    onClick={onClose}
                                    className="product-title text-sm text-secondary hover:text-primary transition-colors line-clamp-2 pe-7"
                                  >
                                    {loc.name}
                                  </Link>
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="[&_tr:not(:last-child)>td]:border-b [&_tr:not(:last-child)>td]:border-border">
                        {/* Brand */}
                        {(() => {
                          const vals = selectedProducts.map((p) => p.brand);
                          const diff = isRowDifferent(vals);
                          return (
                            <tr className={diff ? "bg-accent/40" : "bg-background"}>
                              <td
                                className={`sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)] ${
                                  diff ? "bg-accent" : "bg-background"
                                }`}
                              >
                                <span className="inline-flex flex-wrap items-center gap-1.5">
                                  {labels.brand}
                                  {diff && (
                                    <span className="rounded bg-background px-1.5 py-0.5 text-[10px] font-semibold text-primary border border-primary/20">
                                      {labels.diffBadge}
                                    </span>
                                  )}
                                </span>
                              </td>
                              {selectedProducts.map((p) => (
                                <td
                                  key={p.id}
                                  className="p-3.5 small-text text-secondary border-e last:border-e-0 border-border"
                                >
                                  {p.brand}
                                </td>
                              ))}
                            </tr>
                          );
                        })()}

                        {/* Price */}
                        {(() => {
                          const vals = selectedProducts.map((p) => String(p.price));
                          const diff = isRowDifferent(vals);
                          return (
                            <tr className={diff ? "bg-accent/40" : "bg-background"}>
                              <td
                                className={`sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)] ${
                                  diff ? "bg-accent" : "bg-background"
                                }`}
                              >
                                <span className="inline-flex flex-wrap items-center gap-1.5">
                                  {labels.price}
                                  {diff && (
                                    <span className="rounded bg-background px-1.5 py-0.5 text-[10px] font-semibold text-primary border border-primary/20">
                                      {labels.diffBadge}
                                    </span>
                                  )}
                                </span>
                              </td>
                              {selectedProducts.map((p) => (
                                <td
                                  key={p.id}
                                  className="p-3.5 border-e last:border-e-0 border-border"
                                >
                                  <div className="flex flex-wrap items-baseline gap-2">
                                    <span className="price text-sm text-secondary">
                                      {formatLocalizedPrice(p.price)}
                                    </span>
                                    {p.originalPrice &&
                                      p.originalPrice > p.price && (
                                        <span className="small-text text-secondary/50 line-through">
                                          {formatLocalizedPrice(p.originalPrice)}
                                        </span>
                                      )}
                                  </div>
                                </td>
                              ))}
                            </tr>
                          );
                        })()}

                        {/* Discount */}
                        {(() => {
                          const discounts = selectedProducts.map((p) =>
                            getDiscountPercent(p.price, p.originalPrice)
                          );
                          const diff = isRowDifferent(discounts.map(String));
                          return (
                            <tr className={diff ? "bg-accent/40" : "bg-background"}>
                              <td
                                className={`sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)] ${
                                  diff ? "bg-accent" : "bg-background"
                                }`}
                              >
                                {labels.discount}
                              </td>
                              {selectedProducts.map((p, idx) => {
                                const d = discounts[idx];
                                return (
                                  <td
                                    key={p.id}
                                    className="p-3.5 small-text border-e last:border-e-0 border-border"
                                  >
                                    {d > 0 ? (
                                      <span className="label-text rounded-full bg-accent px-2.5 py-0.5 text-primary border border-primary/20">
                                        -{d}%
                                      </span>
                                    ) : (
                                      <span className="text-secondary/50">
                                        {labels.noDiscount}
                                      </span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })()}

                        {/* Rating */}
                        {(() => {
                          const vals = selectedProducts.map((p) =>
                            p.rating.toFixed(1)
                          );
                          const diff = isRowDifferent(vals);
                          return (
                            <tr className={diff ? "bg-accent/40" : "bg-background"}>
                              <td
                                className={`sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)] ${
                                  diff ? "bg-accent" : "bg-background"
                                }`}
                              >
                                {labels.rating}
                              </td>
                              {selectedProducts.map((p) => (
                                <td
                                  key={p.id}
                                  className="p-3.5 small-text border-e last:border-e-0 border-border"
                                >
                                  <div className="flex items-center gap-1.5">
                                    <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                                    <span className="font-semibold text-secondary">
                                      {p.rating.toFixed(1)}
                                    </span>
                                    <span className="text-secondary/60">
                                      ({p.reviewCount} {labels.reviews})
                                    </span>
                                  </div>
                                </td>
                              ))}
                            </tr>
                          );
                        })()}

                        {/* SKU */}
                        <tr className="bg-background">
                          <td className="sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] bg-background p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)]">
                            {labels.sku}
                          </td>
                          {selectedProducts.map((p) => (
                            <td
                              key={p.id}
                              className="p-3.5 small-text font-mono text-secondary/80 border-e last:border-e-0 border-border"
                            >
                              {p.colorVariations?.[0]?.sku || p.id.toUpperCase()}
                            </td>
                          ))}
                        </tr>

                        {/* Availability */}
                        {(() => {
                          const vals = selectedProducts.map((p) =>
                            String(p.inStock)
                          );
                          const diff = isRowDifferent(vals);
                          return (
                            <tr className={diff ? "bg-accent/40" : "bg-background"}>
                              <td
                                className={`sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)] ${
                                  diff ? "bg-accent" : "bg-background"
                                }`}
                              >
                                {labels.availability}
                              </td>
                              {selectedProducts.map((p) => (
                                <td
                                  key={p.id}
                                  className="p-3.5 small-text border-e last:border-e-0 border-border"
                                >
                                  <span
                                    className={`font-medium ${
                                      p.inStock ? "text-secondary" : "text-primary"
                                    }`}
                                  >
                                    {p.inStock
                                      ? `${labels.inStock} (${p.stockCount})`
                                      : labels.outOfStock}
                                  </span>
                                </td>
                              ))}
                            </tr>
                          );
                        })()}

                        {/* Variations */}
                        <tr className="bg-background">
                          <td className="sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] bg-background p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)]">
                            {labels.variations}
                          </td>
                          {selectedProducts.map((p) => (
                            <td
                              key={p.id}
                              className="p-3.5 small-text border-e last:border-e-0 border-border"
                            >
                              {p.colorVariations && p.colorVariations.length > 0 ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  {p.colorVariations.map((v) => (
                                    <span
                                      key={v.id}
                                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 text-xs text-secondary"
                                    >
                                      <span
                                        className="h-2.5 w-2.5 rounded-full border border-border"
                                        style={{ backgroundColor: v.hex }}
                                      />
                                      <span>{v.name}</span>
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-secondary/60">
                                  {labels.standard}
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>

                        {/* Warranty */}
                        {(() => {
                          const vals = selectedProducts.map(
                            (p) => p.specs?.Warranty || "—"
                          );
                          const diff = isRowDifferent(vals);
                          return (
                            <tr className={diff ? "bg-accent/40" : "bg-background"}>
                              <td
                                className={`sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)] ${
                                  diff ? "bg-accent" : "bg-background"
                                }`}
                              >
                                {labels.warranty}
                              </td>
                              {selectedProducts.map((p, idx) => (
                                <td
                                  key={p.id}
                                  className="p-3.5 small-text text-secondary/85 border-e last:border-e-0 border-border"
                                >
                                  {vals[idx]}
                                </td>
                              ))}
                            </tr>
                          );
                        })()}

                        {/* Dynamic Key Specifications */}
                        {specKeys.map((specKey) => {
                          const vals = selectedProducts.map(
                            (p) => p.specs?.[specKey] || "—"
                          );
                          const diff = isRowDifferent(vals);
                          return (
                            <tr
                              key={specKey}
                              className={diff ? "bg-accent/40" : "bg-background"}
                            >
                              <td
                                className={`sticky start-0 z-20 w-[132px] min-w-[132px] sm:w-44 sm:min-w-[176px] p-3.5 small-text font-semibold text-secondary border-e border-border shadow-[2px_0_8px_-4px_rgba(23,23,23,0.12)] ${
                                  diff ? "bg-accent" : "bg-background"
                                }`}
                              >
                                <span className="inline-flex flex-wrap items-center gap-1.5">
                                  {specKey}
                                  {diff && (
                                    <span className="rounded bg-background px-1.5 py-0.5 text-[10px] font-semibold text-primary border border-primary/20">
                                      {labels.diffBadge}
                                    </span>
                                  )}
                                </span>
                              </td>
                              {selectedProducts.map((p, idx) => (
                                <td
                                  key={p.id}
                                  className="p-3.5 small-text text-secondary/85 border-e last:border-e-0 border-border"
                                >
                                  {vals[idx]}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {viewMode === "select" && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/50 px-5 py-4 sm:px-6">
                <p className="small-text text-secondary/70">
                  {selectedProducts.length < 2
                    ? labels.minTwoHint
                    : labels.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  {selectedProducts.length > 0 &&
                    selectedProducts.length < MAX_COMPARE_PRODUCTS && (
                      <button
                        type="button"
                        onClick={() => setPickerOpen((prev) => !prev)}
                        className="btn-outline inline-flex items-center gap-2 py-2.5 px-4 text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{labels.addAnother}</span>
                      </button>
                    )}

                  <button
                    type="button"
                    disabled={selectedProducts.length < 2}
                    onClick={() => setViewMode("compare")}
                    className={`btn-primary inline-flex items-center gap-2 py-2.5 px-5 text-sm ${
                      selectedProducts.length < 2
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    <GitCompareArrows className="h-4 w-4" />
                    <span>{labels.compareAction}</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
