"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ChevronRight,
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

export function ProductDetailsClient({ product }: { product: Product }) {
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    recordProductView,
    recentlyViewed,
    getReviewsForProduct,
    addProductReview,
    user,
  } = useStore();
  const {
    t,
    formatLocalizedPrice,
    getLocalizedProduct,
    getLocalizedCategory,
  } = useLanguage();

  const [activeImage, setActiveImage] = useState(product.image);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState(user?.name ?? "");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    recordProductView(product.id);
    setActiveImage(product.image);
    setQuantity(1);
  }, [product.id, product.image, recordProductView]);

  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const reviews = getReviewsForProduct(product.id);
  const loc = getLocalizedProduct(product);
  const catObj = CATEGORIES.find((c) => c.slug === product.category);
  const catName = catObj
    ? getLocalizedCategory(catObj).name
    : product.categoryName;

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

  const handleAddToCart = () => {
    addToCart(product.id, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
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
    <div className="container-electro py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 small-text text-secondary/60 mb-8"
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

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-surface border border-border">
            <Image
              src={activeImage}
              alt={loc.name}
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover"
            />
            {discount > 0 && (
              <span className="label-text absolute top-4 start-4 rounded-full bg-accent px-3 py-1.5 text-primary border border-primary/20">
                {t.savePercent.replace("{percent}", String(discount))}
              </span>
            )}
          </div>

          {product.gallery.length > 1 && (
            <div className="flex gap-3">
              {product.gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`relative h-20 w-24 overflow-hidden rounded-xl border bg-surface cursor-pointer transition-all ${
                    activeImage === img
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:border-secondary"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${loc.name} ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-6 flex flex-col text-start">
          <div className="flex items-center gap-3 mb-2">
            <span className="label-text rounded-full bg-surface px-3 py-1 text-secondary border border-border">
              {product.brand}
            </span>
            <span
              className={`small-text font-medium ${
                product.inStock ? "text-secondary/75" : "text-primary"
              }`}
            >
              {product.inStock
                ? `${t.inStock} (${product.stockCount} ${t.available})`
                : t.currentlyOutOfStock}
            </span>
          </div>

          <h1 className="heading-section mb-3">{loc.name}</h1>

          <div className="flex items-center gap-2 mb-5">
            <div className="flex items-center gap-0.5">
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
            <span className="small-text font-medium text-secondary">
              {product.rating.toFixed(1)}
            </span>
            <span className="small-text text-secondary/55">
              ({reviews.length} {t.customerReviewsCount})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 pb-6 mb-6 border-b border-border">
            <span className="heading-card text-secondary">
              {formatLocalizedPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="body-text text-secondary/45 line-through">
                {formatLocalizedPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="body-text text-secondary/80 mb-6">{loc.description}</p>

          {/* Quantity + Add to Cart + Wishlist */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <div className="flex items-center rounded-xl border border-border bg-surface">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-3 text-secondary hover:text-primary cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center body-text font-medium">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stockCount, q + 1))
                }
                aria-label="Increase quantity"
                className="p-3 text-secondary hover:text-primary cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className={`btn-primary flex-1 min-w-[180px] ${
                added ? "bg-secondary border-secondary" : ""
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t.addedToCart}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>{t.addToCart}</span>
                </>
              )}
            </button>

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
              <Heart className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`} />
            </button>
          </div>

          {/* Delivery & Warranty Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-surface border border-border p-4">
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="small-text font-semibold text-secondary">
                  {t.fastOmanDelivery}
                </p>
                <p className="small-text text-secondary/65">{t.freeOver50}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="small-text font-semibold text-secondary">
                  {t.officialWarranty}
                </p>
                <p className="small-text text-secondary/65">
                  {t.genuineHardware}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16 pt-12 border-t border-border text-start">
        {/* Technical Specifications */}
        <div className="lg:col-span-5">
          <h2 className="heading-card mb-5">{t.techSpecs}</h2>
          <div className="rounded-2xl border border-border overflow-hidden">
            <dl className="divide-y divide-border">
              {Object.entries(product.specs).map(([key, val]) => (
                <div
                  key={key}
                  className="grid grid-cols-3 gap-4 px-5 py-3.5 bg-background odd:bg-surface/50"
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
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <h2 className="heading-card mb-5">
              {t.customerReviews} ({reviews.length})
            </h2>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((rev) => (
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
                    <p className="body-text text-secondary/75">{rev.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="body-text text-secondary/65 rounded-2xl border border-border bg-surface p-6">
                {t.noReviewsYet}
              </p>
            )}
          </div>

          {/* Write a Review */}
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-2xl border border-border bg-background p-6 space-y-4"
          >
            <h3 className="heading-sub">{t.writeReview}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text block mb-1.5">{t.yourName}</label>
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
            </div>

            <div>
              <label className="label-text block mb-1.5">{t.reviewTitle}</label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder={t.summarizeExp}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text block mb-1.5">{t.yourReview}</label>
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

            <button type="submit" className="btn-secondary">
              {t.submitReview}
            </button>
          </form>
        </div>
      </div>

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
    </div>
  );
}
