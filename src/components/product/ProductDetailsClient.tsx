"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  Check,
  ChevronRight,
  Headphones,
  Heart,
  Loader2,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { Product } from "@/types/store";
import {
  CATEGORIES,
  PRODUCTS,
  getDiscountPercent,
  getProductById,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductMediaGallery } from "@/components/product/ProductMediaGallery";
import { StickyBottomMiniCart } from "@/components/product/StickyBottomMiniCart";
import {
  computeUnitPrice,
  getProductColorVariations,
  getWholesaleDiscountRate,
} from "@/lib/productVariations";

type DetailTab = "overview" | "specs" | "reviews" | "shipping";

export function ProductDetailsClient({ product }: { product: Product }) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const {
    cart,
    addToCart,
    updateCartQuantity,
    toggleWishlist,
    isWishlisted,
    recordProductView,
    recentlyViewed,
    getReviewsForProduct,
    addProductReview,
    showToast,
    user,
  } = useStore();
  const {
    language,
    t,
    formatLocalizedPrice,
    getLocalizedProduct,
    getLocalizedCategory,
  } = useLanguage();

  const colorVariations = useMemo(
    () => getProductColorVariations(product),
    [product]
  );

  // Variations & Buy Box state
  const [selectedColor, setSelectedColor] = useState(
    colorVariations[0]?.id ?? "charcoal"
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  // Tabs & Review form state
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const [reviewAuthor, setReviewAuthor] = useState(user?.name ?? "");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    recordProductView(product.id);
    setSelectedColor(colorVariations[0]?.id ?? "charcoal");
    setQuantity(1);
    setAdded(false);
    setIsAdding(false);
    setIsBuyingNow(false);
  }, [product.id, recordProductView, colorVariations]);

  const activeVariation =
    colorVariations.find((v) => v.id === selectedColor) ?? colorVariations[0];

  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const reviews = getReviewsForProduct(product.id);
  const loc = getLocalizedProduct(product);
  const catObj = CATEGORIES.find((c) => c.slug === product.category);
  const catName = catObj
    ? getLocalizedCategory(catObj).name
    : product.categoryName;

  const configuredBasePrice =
    product.price + (activeVariation?.priceDelta ?? 0);
  const effectiveUnitPrice = computeUnitPrice(
    product.price,
    activeVariation?.priceDelta ?? 0,
    0,
    quantity
  );
  const lineSubtotal = effectiveUnitPrice * quantity;
  const activeTierRate = getWholesaleDiscountRate(quantity);
  const variationInStock = activeVariation?.inStock ?? product.inStock;
  const variationStockCount = activeVariation?.stockCount ?? product.stockCount;

  useEffect(() => {
    if (quantity > variationStockCount && variationStockCount > 0) {
      setQuantity(variationStockCount);
    }
  }, [quantity, variationStockCount]);

  const relatedProducts = useMemo(() => {
    return PRODUCTS.filter(
      (p) => p.category === product.category && p.id !== product.id
    ).slice(0, 4);
  }, [product.category, product.id]);

  const recentProducts = useMemo(() => {
    return recentlyViewed
      .filter((id) => id !== product.id)
      .map((id) => getProductById(id))
      .filter((p): p is Product => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewed, product.id]);

  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [miniCartColorId, setMiniCartColorId] = useState<string | undefined>(
    undefined
  );

  const miniCartItem = useMemo(
    () =>
      cart.find(
        (item) =>
          item.productId === product.id && item.colorId === miniCartColorId
      ),
    [cart, product.id, miniCartColorId]
  );

  const miniCartVariation = useMemo(
    () => colorVariations.find((v) => v.id === miniCartColorId),
    [colorVariations, miniCartColorId]
  );

  const handleAddToCart = () => {
    if (!variationInStock || isAdding || added) return;
    setIsAdding(true);
    setTimeout(() => {
      addToCart(product.id, quantity, {
        colorId: activeVariation?.id,
        colorName: activeVariation?.name,
        unitPrice: effectiveUnitPrice,
        maxStock: variationStockCount,
      });
      setMiniCartColorId(activeVariation?.id);
      setMiniCartOpen(true);
      showToast(
        language === "ar"
          ? "تمت إضافة المنتج إلى السلة بنجاح!"
          : "Product added to cart successfully!"
      );
      setIsAdding(false);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }, 200);
  };

  const handleBuyNow = () => {
    if (!variationInStock || isBuyingNow) return;
    setIsBuyingNow(true);
    addToCart(product.id, quantity, {
      colorId: activeVariation?.id,
      colorName: activeVariation?.name,
      unitPrice: effectiveUnitPrice,
      maxStock: variationStockCount,
    });
    router.push("/checkout");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError(t.reviewError);
      return;
    }
    setReviewError("");
    addProductReview(product.id, {
      author: reviewAuthor.trim(),
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
    });
    setReviewTitle("");
    setReviewComment("");
  };

  return (
    <div className="container-electro py-6 sm:py-10 overflow-x-hidden">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 small-text text-secondary/60 mb-6"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          {t.home}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <Link
          href={`/category/${product.category}`}
          className="hover:text-primary transition-colors"
        >
          {catName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        <span className="text-secondary font-medium truncate">{loc.name}</span>
      </nav>

      {/* ALIBABA-INSPIRED TWO-COLUMN PRODUCT SHOWCASE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 mb-14 items-start">
        {/* LEFT COLUMN: 4-MODE MULTIMEDIA GALLERY (UNCHANGED) */}
        <ProductMediaGallery
          product={product}
          localizedName={loc.name}
          discount={discount}
          saveLabel={t.savePercent.replace("{percent}", String(discount))}
          selectedVariantImage={activeVariation?.image}
        />

        {/* RIGHT COLUMN: ALIBABA-STYLE CONVERSION BUY BOX */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-6 flex flex-col text-start space-y-5"
        >
          {/* Brand + Stock + Rating */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="label-text rounded-full bg-surface px-3 py-1 text-secondary border border-border">
                {product.brand}
              </span>
              <span className="label-text rounded-full bg-accent px-3 py-1 text-primary border border-primary/20">
                {t.officialWarranty}
              </span>
              <span
                className={`small-text font-medium ${
                  variationInStock ? "text-secondary/75" : "text-primary"
                }`}
              >
                {variationInStock
                  ? `${t.inStock} (${variationStockCount} ${t.available})`
                  : t.currentlyOutOfStock}
              </span>
            </div>

            <h1 className="heading-section">{loc.name}</h1>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= Math.round(product.rating)
                        ? "fill-primary text-primary"
                        : "text-border"
                    }`}
                  />
                ))}
              </div>
              <span className="small-text font-semibold text-secondary">
                {product.rating.toFixed(1)}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className="small-text text-secondary/65 hover:text-primary underline-offset-2 hover:underline cursor-pointer"
              >
                ({reviews.length} {t.customerReviewsCount})
              </button>
              <span className="text-border">|</span>
              <span className="small-text text-secondary/65">
                SKU: {activeVariation?.sku ?? product.id.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Price Highlight Box + Dynamic Wholesale Tiers */}
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="heading-card text-secondary">
                  {formatLocalizedPrice(effectiveUnitPrice)}
                </span>
                {product.originalPrice &&
                  product.originalPrice > product.price && (
                    <span className="body-text text-secondary/45 line-through">
                      {formatLocalizedPrice(
                        product.originalPrice +
                          (activeVariation?.priceDelta ?? 0)
                      )}
                    </span>
                  )}
                {discount > 0 && (
                  <span className="label-text rounded-full bg-accent px-2.5 py-1 text-primary border border-primary/20">
                    -{discount}%
                  </span>
                )}
              </div>

              {quantity > 1 && (
                <span className="small-text font-semibold text-primary">
                  {t.subtotal}: {formatLocalizedPrice(lineSubtotal)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/80">
              {[
                {
                  qty: language === "ar" ? "١ – ٤ قطع" : "1 – 4 units",
                  price: configuredBasePrice,
                  active: activeTierRate === 0,
                },
                {
                  qty: language === "ar" ? "٥ – ١٩ قطعة" : "5 – 19 units",
                  price: Number((configuredBasePrice * 0.95).toFixed(3)),
                  active: activeTierRate === 0.05,
                },
                {
                  qty: language === "ar" ? "٢٠+ قطعة" : "20+ units",
                  price: Number((configuredBasePrice * 0.9).toFixed(3)),
                  active: activeTierRate === 0.1,
                },
              ].map((tier) => (
                <div
                  key={tier.qty}
                  className={`rounded-xl border px-3 py-2 transition-colors ${
                    tier.active
                      ? "border-primary bg-accent"
                      : "border-border/70 bg-background"
                  }`}
                >
                  <p
                    className={`small-text font-semibold ${
                      tier.active ? "text-primary" : "text-secondary"
                    }`}
                  >
                    {formatLocalizedPrice(tier.price)}
                  </p>
                  <p className="small-text text-secondary/65">{tier.qty}</p>
                </div>
              ))}
            </div>

            <p className="small-text text-secondary/70">
              {language === "ar"
                ? "شامل الضريبة · شحن مجاني للطلبات فوق 50.000 ر.ع."
                : "VAT included · Free delivery across Oman on orders over OMR 50.000"}
            </p>
          </div>

          {/* Short Description */}
          <p className="body-text text-secondary/80">{loc.shortDescription}</p>

          {/* Interactive Color / Finish Variation Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="label-text text-secondary">
                {language === "ar" ? "اللون" : "Finish / Color"}:{" "}
                <strong className="text-primary">
                  {activeVariation?.name}
                </strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {colorVariations.map((color) => {
                const active = selectedColor === color.id;
                return (
                  <motion.button
                    key={color.id}
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    type="button"
                    onClick={() => setSelectedColor(color.id)}
                    className={`relative flex items-center gap-2 rounded-xl border px-3.5 py-2 small-text font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-primary bg-accent text-secondary"
                        : "border-border bg-background text-secondary/75 hover:border-secondary"
                    } ${!color.inStock ? "opacity-55" : ""}`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-border shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Cart + Buy Now + Wishlist */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-xl border border-border bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!variationInStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-3 text-secondary hover:text-primary disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center body-text font-medium">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(variationStockCount, q + 1))
                  }
                  disabled={!variationInStock || quantity >= variationStockCount}
                  aria-label="Increase quantity"
                  className="p-3 text-secondary hover:text-primary disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <motion.button
                whileHover={
                  prefersReduced || !variationInStock
                    ? undefined
                    : { scale: 1.01 }
                }
                whileTap={
                  prefersReduced || !variationInStock
                    ? undefined
                    : { scale: 0.98 }
                }
                type="button"
                onClick={handleAddToCart}
                disabled={!variationInStock || isAdding}
                className={`btn-primary flex-1 min-w-[160px] ${
                  added ? "bg-secondary border-secondary" : ""
                }`}
              >
                {isAdding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{t.addedToCart}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      {variationInStock ? t.addToCart : t.outOfStock}
                    </span>
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={t.wishlist}
                className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  wishlisted
                    ? "border-primary bg-accent text-primary"
                    : "border-border text-secondary hover:border-secondary"
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`}
                />
              </button>
            </div>

            <motion.button
              whileTap={
                prefersReduced || !variationInStock
                  ? undefined
                  : { scale: 0.99 }
              }
              type="button"
              onClick={handleBuyNow}
              disabled={!variationInStock || isBuyingNow}
              className="btn-secondary w-full"
            >
              <Zap className="h-4 w-4 text-primary" />
              <span>
                {language === "ar" ? "اشترِ الآن" : "Buy Now — Fast Checkout"}
              </span>
            </motion.button>
          </div>

          {/* Trust & Delivery Highlights */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-surface border border-border p-4">
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="small-text font-semibold text-secondary">
                  {t.fastOmanDelivery}
                </p>
                <p className="small-text text-secondary/65">{t.freeOver50}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="small-text font-semibold text-secondary">
                  {t.officialWarranty}
                </p>
                <p className="small-text text-secondary/65">
                  {t.genuineHardware}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="small-text font-semibold text-secondary">
                  {language === "ar" ? "دفع آمن" : "Secure Checkout"}
                </p>
                <p className="small-text text-secondary/65">
                  {language === "ar"
                    ? "الدفع عند الاستلام أو إلكترونياً"
                    : "COD & Gateway Protected"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Headphones className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="small-text font-semibold text-secondary">
                  {language === "ar" ? "دعم عُمان" : "Oman Support"}
                </p>
                <p className="small-text text-secondary/65">
                  <Link href="/contact" className="hover:text-primary underline">
                    {t.contactSupport}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* INTERACTIVE DETAIL TABS */}
      <section className="mb-16 pt-8 border-t border-border text-start">
        <div className="flex flex-wrap gap-2 border-b border-border pb-4 mb-8">
          {[
            {
              id: "overview" as DetailTab,
              label: language === "ar" ? "نظرة عامة والمميزات" : "Overview & Highlights",
            },
            { id: "specs" as DetailTab, label: t.techSpecs },
            {
              id: "reviews" as DetailTab,
              label: `${t.customerReviews} (${reviews.length})`,
            },
            {
              id: "shipping" as DetailTab,
              label: language === "ar" ? "الشحن والضمان" : "Shipping & Warranty",
            },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-xl px-4 py-2.5 small-text font-semibold transition-colors cursor-pointer ${
                  active
                    ? "text-background"
                    : "bg-surface text-secondary/75 hover:text-secondary"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pdp-active-tab"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-secondary"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="tab-overview"
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-7 space-y-4">
                <h2 className="heading-card">{loc.name}</h2>
                <p className="body-text text-secondary/80">{loc.description}</p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Sparkles,
                    title:
                      language === "ar" ? "تصميم رائد" : "Flagship Engineering",
                    text:
                      language === "ar"
                        ? "مختبر للأداء اليومي المستقر."
                        : "Built for sustained daily performance.",
                  },
                  {
                    icon: ShieldCheck,
                    title: t.officialWarranty,
                    text: t.genuineHardware,
                  },
                  {
                    icon: Truck,
                    title: t.fastOmanDelivery,
                    text: t.freeOver50,
                  },
                  {
                    icon: RotateCcw,
                    title: language === "ar" ? "إرجاع سهل" : "14-Day Returns",
                    text:
                      language === "ar"
                        ? "استبدال وإرجاع ميسر."
                        : "Hassle-free local return policy.",
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-border bg-surface p-4 space-y-2"
                    >
                      <Icon className="h-5 w-5 text-primary" />
                      <h3 className="product-title">{card.title}</h3>
                      <p className="small-text text-secondary/70">
                        {card.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === "specs" && (
            <motion.div
              key="tab-specs"
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="max-w-3xl rounded-2xl border border-border overflow-hidden"
            >
              <dl className="divide-y divide-border">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div
                    key={key}
                    className="grid grid-cols-3 gap-4 px-5 py-3.5 bg-background odd:bg-surface/60"
                  >
                    <dt className="small-text font-medium text-secondary/65">
                      {key}
                    </dt>
                    <dd className="col-span-2 small-text font-medium text-secondary">
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          )}

          {activeTab === "reviews" && (
            <motion.div
              key="tab-reviews"
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-7 space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-border bg-surface p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="small-text font-semibold text-secondary">
                          {rev.author}
                        </span>
                        <span className="small-text text-secondary/55">
                          {rev.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-primary text-primary"
                                : "text-border"
                            }`}
                          />
                        ))}
                      </div>
                      <h4 className="product-title">{rev.title}</h4>
                      <p className="body-text text-secondary/75">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="body-text text-secondary/65 rounded-2xl border border-border bg-surface p-6">
                    {t.noReviewsYet}
                  </p>
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="lg:col-span-5 rounded-2xl border border-border bg-background p-6 space-y-4 self-start"
              >
                <h3 className="heading-sub">{t.writeReview}</h3>
                <div>
                  <label className="label-text block mb-1.5">
                    {t.yourName}
                  </label>
                  <input
                    type="text"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder={t.enterYourName}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text block mb-1.5">{t.rating}</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="input-field cursor-pointer"
                  >
                    <option value={5}>5</option>
                    <option value={4}>4</option>
                    <option value={3}>3</option>
                    <option value={2}>2</option>
                    <option value={1}>1</option>
                  </select>
                </div>
                <div>
                  <label className="label-text block mb-1.5">
                    {t.reviewTitle}
                  </label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder={t.summarizeExp}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text block mb-1.5">
                    {t.yourReview}
                  </label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={t.shareExp}
                    className="input-field"
                  />
                </div>
                {reviewError && (
                  <p className="small-text text-primary">{reviewError}</p>
                )}
                <button type="submit" className="btn-secondary w-full">
                  {t.submitReview}
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === "shipping" && (
            <motion.div
              key="tab-shipping"
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl"
            >
              <div className="rounded-2xl border border-border bg-surface p-6 space-y-2">
                <h3 className="heading-sub">{t.fastOmanDelivery}</h3>
                <p className="body-text text-secondary/75">
                  {language === "ar"
                    ? "توصيل في نفس اليوم أو اليوم التالي داخل مسقط، وخلال 1–3 أيام عمل إلى صلالة وصحار ونزوى وصور."
                    : "Same-day or next-day courier delivery in Muscat, and 1–3 business days to Salalah, Sohar, Nizwa, and Sur."}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-6 space-y-2">
                <h3 className="heading-sub">{t.officialWarranty}</h3>
                <p className="body-text text-secondary/75">
                  {language === "ar"
                    ? "ضمان رسمي معتمد مع سياسة إرجاع واستبدال خلال 14 يوماً للأجهزة المختومة."
                    : "Official regional manufacturer warranty with a 14-day return window for sealed hardware."}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-border mb-16 text-start">
          <h2 className="heading-section mb-8">{t.relatedProducts}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentProducts.length > 0 && (
        <section className="pt-12 border-t border-border text-start">
          <h2 className="heading-section mb-8">{t.recentlyViewed}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {recentProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Single Product Page Sticky Bottom Mini Cart */}
      <StickyBottomMiniCart
        isOpen={miniCartOpen}
        onClose={() => setMiniCartOpen(false)}
        product={product}
        localizedName={loc.name}
        cartItem={miniCartItem}
        thumbnailUrl={miniCartVariation?.image ?? product.image}
        unitPrice={miniCartItem?.unitPrice ?? effectiveUnitPrice}
        maxStock={miniCartVariation?.stockCount ?? product.stockCount}
        onUpdateQuantity={(nextQty) => {
          updateCartQuantity(product.id, nextQty, miniCartColorId);
          if (nextQty <= 0) setMiniCartOpen(false);
        }}
      />
    </div>
  );
}
