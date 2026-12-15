"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { FREE_SHIPPING_THRESHOLD, getProductById } from "@/data/catalog";

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    shippingFee,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();
  const { t, formatLocalizedPrice, getLocalizedProduct } = useLanguage();

  const detailedItems = cart
    .map((item) => {
      const product = getProductById(item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - cartSubtotal
  );
  const progressPercent = Math.min(
    100,
    Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="container-electro py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-border text-start">
        <div>
          <h1 className="heading-section mb-2">{t.shoppingCart}</h1>
          <p className="body-text text-secondary/70">{t.cartDesc}</p>
        </div>

        {detailedItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="btn-outline py-2.5 px-4 self-start sm:self-auto"
          >
            {t.clearCart}
          </button>
        )}
      </div>

      {detailedItems.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {/* Free Shipping Progress */}
            <div className="rounded-2xl border border-border bg-accent p-4 sm:p-5 space-y-2.5 text-start">
              <div className="flex items-center gap-2.5 small-text font-medium text-secondary">
                <Truck className="h-4 w-4 text-primary shrink-0" />
                {remainingForFreeShipping > 0 ? (
                  <span>
                    {t.addMoreFreeShipping.replace(
                      "{amount}",
                      formatLocalizedPrice(remainingForFreeShipping)
                    )}
                  </span>
                ) : (
                  <span className="text-primary font-semibold">
                    {t.unlockedFreeDelivery}
                  </span>
                )}
              </div>
              <div className="h-2 w-full rounded-full bg-background overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {detailedItems.map(
              ({
                product,
                quantity,
                colorId,
                colorName,
                editionId,
                editionName,
                unitPrice,
              }) => {
                const loc = getLocalizedProduct(product);
                const pricePerUnit = unitPrice ?? product.price;
                const rowKey = `${product.id}-${colorId ?? ""}-${editionId ?? ""}`;
                return (
                  <div
                    key={rowKey}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 rounded-2xl border border-border bg-background p-4 sm:p-5 text-start"
                  >
                    <Link
                      href={`/product/${product.slug}`}
                      className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-surface border border-border"
                    >
                      <Image
                        src={product.image}
                        alt={loc.name}
                        fill
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <span className="small-text text-secondary/60">
                        {product.brand}
                      </span>
                      <Link
                        href={`/product/${product.slug}`}
                        className="product-title block hover:text-primary transition-colors mb-1"
                      >
                        {loc.name}
                      </Link>
                      {(colorName || editionName) && (
                        <p className="small-text text-secondary/65 mb-1">
                          {[colorName, editionName].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <p className="price-text text-secondary">
                        {formatLocalizedPrice(pricePerUnit)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                      <div className="flex items-center rounded-xl border border-border bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              product.id,
                              quantity - 1,
                              colorId ?? "",
                              editionId ?? ""
                            )
                          }
                          aria-label="Decrease quantity"
                          className="p-2.5 text-secondary hover:text-primary cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center small-text font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(
                              product.id,
                              quantity + 1,
                              colorId ?? "",
                              editionId ?? ""
                            )
                          }
                          aria-label="Increase quantity"
                          className="p-2.5 text-secondary hover:text-primary cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="text-end min-w-[96px]">
                        <p className="price-text text-secondary">
                          {formatLocalizedPrice(pricePerUnit * quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(
                            product.id,
                            colorId ?? "",
                            editionId ?? ""
                          )
                        }
                        aria-label={`Remove ${loc.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-secondary/65 hover:border-primary hover:text-primary transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              }
            )}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-border bg-surface p-6 space-y-5 text-start">
              <h2 className="heading-card">{t.orderSummary}</h2>

              <div className="space-y-3 pb-4 border-b border-border">
                <div className="flex justify-between body-text text-secondary/80">
                  <span>{t.subtotal}</span>
                  <span className="font-medium text-secondary">
                    {formatLocalizedPrice(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between body-text text-secondary/80">
                  <span>{t.delivery}</span>
                  <span className="font-medium text-secondary">
                    {shippingFee === 0
                      ? t.free
                      : formatLocalizedPrice(shippingFee)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="heading-sub">{t.total}</span>
                <span className="heading-card text-primary">
                  {formatLocalizedPrice(cartTotal)}
                </span>
              </div>

              <Link href="/checkout" className="btn-primary w-full">
                <span>{t.proceedToCheckout}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>

              <Link href="/shop" className="btn-outline w-full">
                {t.continueShopping}
              </Link>
            </div>
          </aside>
        </div>
      ) : (
        <div className="rounded-3xl border border-border bg-surface p-12 text-center space-y-4 max-w-xl mx-auto my-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="heading-card">{t.cartEmptyTitle}</h2>
          <p className="body-text text-secondary/70">{t.cartEmptyDesc}</p>
          <div className="pt-2">
            <Link href="/shop" className="btn-primary">
              <span>{t.startShopping}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
