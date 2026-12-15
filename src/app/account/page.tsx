"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, Package, User, Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";
import { ORDER_STATUS_AR } from "@/i18n/translations";

export default function AccountPage() {
  const { user, orders, wishlist, updateUserProfile, logoutUser } = useStore();
  const { language, t, formatLocalizedPrice } = useLanguage();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [city, setCity] = useState(user?.city ?? "Muscat");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone);
      setAddress(user.address);
      setCity(user.city);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container-electro py-14">
        <div className="max-w-lg mx-auto rounded-3xl border border-border bg-surface p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
            <User className="h-6 w-6" />
          </div>
          <h1 className="heading-card">{t.signInAccountTitle}</h1>
          <p className="body-text text-secondary/70">{t.signInAccountDesc}</p>
          <div className="pt-2">
            <Link href="/login" className="btn-primary">
              <span>{t.signInRegister}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, email, phone, address, city });
  };

  return (
    <div className="container-electro py-10 sm:py-14 text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
        <div>
          <h1 className="heading-section mb-1">
            {t.welcomeUser.replace("{name}", user.name)}
          </h1>
          <p className="body-text text-secondary/70">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={logoutUser}
          className="btn-outline py-2.5 px-4 self-start sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.signOut}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-border bg-background p-6 space-y-4"
          >
            <h2 className="heading-card">{t.accountDetails}</h2>

            <div>
              <label className="label-text block mb-1.5">{t.fullName}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text block mb-1.5">
                {t.emailAddress}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text block mb-1.5">{t.phone}</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text block mb-1.5">{t.city}</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text block mb-1.5">{t.address}</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full">
              {t.saveChanges}
            </button>
          </form>

          <Link
            href="/wishlist"
            className="mt-4 flex items-center justify-between rounded-2xl border border-border bg-surface p-5 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <Heart className="h-5 w-5 text-primary" />
              <span className="product-title">{t.savedWishlistItems}</span>
            </div>
            <span className="label-text rounded-full bg-accent px-3 py-1 text-primary">
              {wishlist.length}
            </span>
          </Link>
        </div>

        {/* Orders */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="heading-card">{t.recentOrders}</h2>
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-border bg-surface p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <Package className="h-5 w-5 text-primary" />
                  <span className="product-title">{order.id}</span>
                </div>
                <span className="label-text rounded-full bg-accent px-3 py-1 text-primary border border-primary/20">
                  {language === "ar"
                    ? (ORDER_STATUS_AR[order.status] ?? order.status)
                    : order.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="small-text text-secondary/75">
                  {order.items.length}{" "}
                  {order.items.length === 1 ? t.itemSingular : t.itemsPlural} ·{" "}
                  {t.deliveryTo} {order.city}
                </div>
                <div className="flex items-center gap-4">
                  <span className="price-text">
                    {formatLocalizedPrice(order.total)}
                  </span>
                  <Link
                    href={`/track-order?id=${encodeURIComponent(order.id)}`}
                    className="small-text font-semibold text-primary hover:underline"
                  >
                    {t.trackOrder}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
