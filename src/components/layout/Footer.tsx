"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { useLanguage } from "@/context/LanguageContext";

export function Footer() {
  const { language, t, getLocalizedCategory } = useLanguage();
  const currentYear = new Date().getFullYear();
  const copyrightText =
    language === "ar"
      ? `© ${currentYear} إلكترو. جميع الحقوق محفوظة.`
      : `© ${currentYear} Electro. All Rights Reserved.`;

  return (
    <footer className="bg-secondary text-background border-t border-border/15 mt-auto">
      <div className="container-electro py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center">
              <div className="inline-flex items-center justify-center rounded-xl bg-background px-3 py-2">
                <Image
                  src="/images/electro-logo.png"
                  alt="Electro"
                  width={140}
                  height={46}
                  className="h-9 sm:h-10 w-auto object-contain"
                />
              </div>
            </Link>
            <p className="body-text !text-background/75 max-w-sm">
              {t.footerDesc}
            </p>
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2.5 small-text text-background/75">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                <span>{t.footerAddress}</span>
              </div>
              <div className="flex items-center gap-2.5 small-text text-background/75">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <span dir="ltr">+968 2456 7890</span>
              </div>
              <div className="flex items-center gap-2.5 small-text text-background/75">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a
                  href="mailto:electro@example.com"
                  className="hover:text-primary transition-colors"
                >
                  electro@example.com
                </a>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="heading-sub text-background">{t.categories}</h4>
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              {CATEGORIES.map((cat) => {
                const locCat = getLocalizedCategory(cat);
                return (
                  <li key={cat.slug}>
                    <Link
                      href={`/category/${cat.slug}`}
                      className="small-text text-background/70 hover:text-primary transition-colors"
                    >
                      {locCat.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="heading-sub text-background">{t.quickLinks}</h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/shop"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.shopAll}
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.myAccount}
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.wishlist}
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.shoppingCart}
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.checkout}
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="heading-sub text-background">{t.customerSupport}</h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/track-order"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.trackYourOrder}
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.faqFull}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.aboutElectro}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="small-text text-background/70 hover:text-primary transition-colors"
                >
                  {t.contactSupport}
                </Link>
              </li>
            </ul>

            <div className="pt-3">
              <p className="label-text text-background/50 mb-2">
                {t.acceptedPayments}
              </p>
              <div className="flex flex-wrap gap-2">
                {["Visa", "Mastercard", "OmanNet", t.cod].map((method) => (
                  <span
                    key={method}
                    className="small-text rounded-lg border border-background/15 px-2.5 py-1 text-background/80"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright, Socials & Developed By */}
        <div className="mt-12 pt-8 border-t border-background/15 flex flex-col lg:flex-row items-center justify-between gap-4">
          <p
            suppressHydrationWarning
            className="small-text text-background/60 text-center lg:text-start"
          >
            {copyrightText}
          </p>

          <div className="flex items-center gap-5 small-text text-background/70">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary transition-colors"
            >
              X (Twitter)
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary transition-colors"
            >
              YouTube
            </a>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="small-text text-background/60 whitespace-nowrap">
              {language === "ar" ? "تم التطوير بواسطة" : "Developed by"}
            </span>
            <Image
              src="/images/webgbl-logo.png"
              alt="WEBGBL"
              width={112}
              height={40}
              className="h-6 sm:h-7 w-auto object-contain shrink-0"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
