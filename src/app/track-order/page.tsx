"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, Search, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { ORDER_STATUS_AR } from "@/i18n/translations";
import { OrderStatus } from "@/types/store";

const STEPS: OrderStatus[] = [
  "Order Placed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { orders } = useStore();
  const { language, t, formatLocalizedPrice } = useLanguage();
  const initialId = searchParams.get("id") ?? "ELC-2026-8492";

  const [orderIdInput, setOrderIdInput] = useState(initialId);
  const [searchedId, setSearchedId] = useState(initialId);

  const matchedOrder = orders.find(
    (o) => o.id.toLowerCase() === searchedId.trim().toLowerCase()
  );

  const currentStepIndex = matchedOrder
    ? STEPS.indexOf(matchedOrder.status)
    : -1;

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchedId(orderIdInput);
  };

  return (
    <div className="container-electro py-10 sm:py-16 text-start">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <span className="label-text inline-block rounded-full bg-accent px-3.5 py-1.5 text-primary border border-primary/20 mb-3">
            {t.liveStatus}
          </span>
          <h1 className="heading-section mb-2">{t.trackOrderTitle}</h1>
          <p className="body-text text-secondary/75">{t.trackOrderDesc}</p>
        </div>

        <form
          onSubmit={handleTrack}
          className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-border bg-surface p-4"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/50" />
            <input
              type="text"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder={t.enterOrderIdPlaceholder}
              aria-label={t.orderNumber}
              className="input-field ps-10"
            />
          </div>
          <button type="submit" className="btn-primary shrink-0">
            {t.trackOrder}
          </button>
        </form>

        {matchedOrder ? (
          <div className="rounded-3xl border border-border bg-background p-6 sm:p-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
              <div>
                <p className="small-text text-secondary/60">{t.orderNumber}</p>
                <h2 className="heading-card">{matchedOrder.id}</h2>
              </div>
              <div className="text-start sm:text-end">
                <p className="small-text text-secondary/60">
                  {t.estimatedDelivery}
                </p>
                <p className="product-title text-primary">
                  {matchedOrder.estimatedDelivery}
                </p>
              </div>
            </div>

            {/* Progress Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {STEPS.map((step, idx) => {
                const completed = idx <= currentStepIndex;
                const label =
                  language === "ar" ? (ORDER_STATUS_AR[step] ?? step) : step;
                return (
                  <div
                    key={step}
                    className={`rounded-2xl border p-3.5 flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 ${
                      completed
                        ? "border-primary bg-accent"
                        : "border-border bg-surface/60"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        completed ? "text-primary" : "text-secondary/30"
                      }`}
                    />
                    <span
                      className={`small-text font-medium ${
                        completed ? "text-secondary" : "text-secondary/50"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Shipping & Items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-border">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="h-4 w-4 text-primary" />
                  <h3 className="heading-sub">{t.deliveryDestination}</h3>
                </div>
                <p className="body-text font-medium text-secondary">
                  {matchedOrder.customerName}
                </p>
                <p className="small-text text-secondary/70">
                  {matchedOrder.address}, {matchedOrder.city}
                </p>
                <p className="small-text text-secondary/70" dir="ltr">
                  {matchedOrder.phone}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-4 w-4 text-primary" />
                  <h3 className="heading-sub">{t.orderItems}</h3>
                </div>
                {matchedOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between small-text"
                  >
                    <span className="text-secondary/80">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium text-secondary">
                      {formatLocalizedPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-border price-text">
                  <span>{t.total}</span>
                  <span className="text-primary">
                    {formatLocalizedPrice(matchedOrder.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-2">
            <h2 className="heading-sub">{t.orderNotFound}</h2>
            <p className="body-text text-secondary/70">
              {t.orderNotFoundDesc.replace("{id}", searchedId)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="container-electro py-14 body-text">Loading...</div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
