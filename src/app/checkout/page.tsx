"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { getProductById } from "@/data/catalog";
import { OrderRecord } from "@/types/store";

export default function CheckoutPage() {
  const { cart, cartSubtotal, shippingFee, cartTotal, user, createOrder } =
    useStore();
  const { t, formatLocalizedPrice, getLocalizedProduct } = useLanguage();

  const [customerName, setCustomerName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [city, setCity] = useState(user?.city ?? "Muscat");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "card_gateway">(
    "cod"
  );
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  const detailedItems = cart
    .map((item) => {
      const product = getProductById(item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !customerName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      setError(t.checkoutError);
      return;
    }
    setError("");

    const order = createOrder({
      items: detailedItems.map(
        ({ product, quantity, colorName, editionName, unitPrice }) => ({
          productId: product.id,
          name:
            colorName || editionName
              ? `${product.name} (${[colorName, editionName]
                  .filter(Boolean)
                  .join(", ")})`
              : product.name,
          price: unitPrice ?? product.price,
          quantity,
          image: product.image,
        })
      ),
      subtotal: cartSubtotal,
      shipping: shippingFee,
      total: cartTotal,
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city,
      paymentMethod,
    });

    setPlacedOrder(order);
  };

  if (placedOrder) {
    return (
      <div className="container-electro py-12 sm:py-16">
        <div className="max-w-2xl mx-auto rounded-3xl border border-border bg-surface p-8 sm:p-10 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-primary">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="heading-section">{t.orderConfirmed}</h1>
          <p className="body-text text-secondary/75">
            {t.orderConfirmedDesc
              .replace("{name}", placedOrder.customerName)
              .replace("{id}", placedOrder.id)
              .replace("{city}", placedOrder.city)}
          </p>

          {placedOrder.paymentMethod === "card_gateway" && (
            <div className="rounded-2xl border border-primary/25 bg-accent p-4 text-start small-text text-secondary/85">
              {t.gatewayNote}
            </div>
          )}

          <div className="rounded-2xl border border-border bg-background p-5 text-start space-y-2">
            <div className="flex justify-between small-text">
              <span className="text-secondary/65">{t.orderNumber}</span>
              <span className="font-semibold text-secondary">
                {placedOrder.id}
              </span>
            </div>
            <div className="flex justify-between small-text">
              <span className="text-secondary/65">{t.estimatedDelivery}</span>
              <span className="font-semibold text-secondary">
                {placedOrder.estimatedDelivery}
              </span>
            </div>
            <div className="flex justify-between small-text">
              <span className="text-secondary/65">{t.totalAmount}</span>
              <span className="font-semibold text-primary">
                {formatLocalizedPrice(placedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/track-order?id=${encodeURIComponent(placedOrder.id)}`}
              className="btn-primary"
            >
              <span>{t.trackOrder}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href="/shop" className="btn-outline">
              {t.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <div className="container-electro py-14 text-center space-y-4">
        <h1 className="heading-section">{t.cartEmptyTitle}</h1>
        <p className="body-text text-secondary/70">{t.cartEmptyDesc}</p>
        <Link href="/shop" className="btn-primary">
          {t.startShopping}
        </Link>
      </div>
    );
  }

  return (
    <div className="container-electro py-10 sm:py-14">
      <div className="mb-8 pb-6 border-b border-border text-start">
        <h1 className="heading-section mb-2">{t.checkout}</h1>
        <p className="body-text text-secondary/70">{t.checkoutDesc}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
      >
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-8 text-start">
          <div className="rounded-2xl border border-border bg-background p-6 space-y-5">
            <h2 className="heading-card">{t.shippingInfo}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text block mb-1.5">
                  {t.fullNameReq}
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text block mb-1.5">{t.emailReq}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-text block mb-1.5">{t.phoneReq}</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+968 9XXX XXXX"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text block mb-1.5">
                  {t.cityRegion}
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value="Muscat">Muscat / مسقط</option>
                  <option value="Salalah">Salalah / صلالة</option>
                  <option value="Sohar">Sohar / صحار</option>
                  <option value="Nizwa">Nizwa / نزوى</option>
                  <option value="Sur">Sur / صور</option>
                  <option value="Ibri">Ibri / عبري</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label-text block mb-1.5">
                {t.streetAddressReq}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-6 space-y-4">
            <h2 className="heading-card">{t.paymentMethod}</h2>

            <label
              className={`flex items-start gap-3.5 rounded-xl border p-4 cursor-pointer transition-colors ${
                paymentMethod === "cod"
                  ? "border-primary bg-accent"
                  : "border-border hover:border-secondary"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="mt-1 accent-primary"
              />
              <div>
                <p className="product-title">{t.codTitle}</p>
                <p className="small-text text-secondary/70">{t.codDesc}</p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3.5 rounded-xl border p-4 cursor-pointer transition-colors ${
                paymentMethod === "card_gateway"
                  ? "border-primary bg-accent"
                  : "border-border hover:border-secondary"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "card_gateway"}
                onChange={() => setPaymentMethod("card_gateway")}
                className="mt-1 accent-primary"
              />
              <div>
                <p className="product-title">{t.cardGatewayTitle}</p>
                <p className="small-text text-secondary/70">
                  {t.cardGatewayDesc}
                </p>
              </div>
            </label>
          </div>

          {error && (
            <p className="small-text text-primary font-medium">{error}</p>
          )}
        </div>

        {/* Right: Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-border bg-surface p-6 space-y-5 text-start">
            <h2 className="heading-card">{t.orderSummary}</h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pe-1">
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
                  return (
                    <div
                      key={`${product.id}-${colorId ?? ""}-${editionId ?? ""}`}
                      className="flex items-center gap-3 rounded-xl bg-background border border-border p-3"
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                        <Image
                          src={product.image}
                          alt={loc.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="small-text font-medium text-secondary truncate">
                          {loc.name}
                        </p>
                        {(colorName || editionName) && (
                          <p className="small-text text-secondary/55 truncate">
                            {[colorName, editionName]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                        <p className="small-text text-secondary/60">
                          × {quantity}
                        </p>
                      </div>
                      <span className="small-text font-semibold text-secondary">
                        {formatLocalizedPrice(pricePerUnit * quantity)}
                      </span>
                    </div>
                  );
                }
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-border">
              <div className="flex justify-between body-text text-secondary/80">
                <span>{t.subtotal}</span>
                <span>{formatLocalizedPrice(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between body-text text-secondary/80">
                <span>{t.delivery}</span>
                <span>
                  {shippingFee === 0
                    ? t.free
                    : formatLocalizedPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-border">
                <span className="heading-sub">{t.total}</span>
                <span className="heading-card text-primary">
                  {formatLocalizedPrice(cartTotal)}
                </span>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full">
              <Lock className="h-4 w-4" />
              <span>{t.placeOrder}</span>
            </button>

            <div className="flex items-center justify-center gap-4 pt-1 small-text text-secondary/60">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-primary" />
                {t.officialWarranty}
              </span>
              <span className="flex items-center gap-1">
                <Truck className="h-4 w-4 text-primary" />
                {t.delivery13Days}
              </span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
