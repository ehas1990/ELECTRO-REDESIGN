"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { getProductById } from "@/data/catalog";
import { Product } from "@/types/store";
import { ProductCard } from "@/components/product/ProductCard";

export default function WishlistPage() {
  const { wishlist, addToCart, toggleWishlist } = useStore();
  const { t } = useLanguage();

  const items = wishlist
    .map((id) => getProductById(id))
    .filter((p): p is Product => Boolean(p));

  const moveAllToCart = () => {
    items.forEach((item) => {
      if (item.inStock) addToCart(item.id, 1);
    });
  };

  return (
    <div className="container-electro py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-border text-start">
        <div>
          <h1 className="heading-section mb-2">{t.myWishlist}</h1>
          <p className="body-text text-secondary/70">
            {items.length}{" "}
            {items.length === 1 ? t.itemSingular : t.itemsPlural}{" "}
            {t.itemsSavedForLater}
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={moveAllToCart}
              className="btn-primary"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{t.addAllToCart}</span>
            </button>
            <button
              type="button"
              onClick={() => items.forEach((p) => toggleWishlist(p.id))}
              className="btn-outline"
            >
              {t.clearWishlist}
            </button>
          </div>
        )}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-border bg-surface p-12 text-center space-y-4 max-w-xl mx-auto my-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="heading-card">{t.wishlistEmptyTitle}</h2>
          <p className="body-text text-secondary/70">{t.wishlistEmptyDesc}</p>
          <div className="pt-2">
            <Link href="/shop" className="btn-primary">
              <span>{t.exploreProducts}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
