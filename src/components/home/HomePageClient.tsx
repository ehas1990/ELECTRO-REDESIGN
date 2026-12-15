"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Truck,
  BadgeCheck,
} from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { FadeIn, HeroReveal } from "@/components/ui/MotionPrimitives";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { useLanguage } from "@/context/LanguageContext";

const TRUST_ICONS = [Truck, ShieldCheck, BadgeCheck, RotateCcw, Headphones];

export function HomePageClient() {
  const { t } = useLanguage();

  const featuredProducts = PRODUCTS.filter((p) => p.isFeatured).slice(0, 4);
  const newArrivals = PRODUCTS.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);

  return (
    <>
      {/* B. HOMEPAGE HERO SECTION */}
      <section className="border-b border-border bg-background">
        <div className="container-electro py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 text-start">
              <HeroReveal>
                <span className="label-text inline-block rounded-full bg-accent px-3.5 py-1.5 text-primary border border-primary/20">
                  {t.heroBadge}
                </span>
              </HeroReveal>

              <HeroReveal delay={0.06}>
                <h1 className="heading-hero">{t.heroTitle}</h1>
              </HeroReveal>

              <HeroReveal delay={0.12}>
                <p className="body-text text-secondary/75 max-w-xl">
                  {t.heroDesc}
                </p>
              </HeroReveal>

              <HeroReveal delay={0.18}>
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link href="/shop" className="btn-primary">
                    <span>{t.shopNow}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                  <Link href="/category/smartphones" className="btn-outline">
                    <span>{t.exploreProducts}</span>
                  </Link>
                </div>
              </HeroReveal>
            </div>

            <div className="lg:col-span-6">
              <HeroReveal delay={0.1}>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-surface border border-border">
                  <Image
                    src="/images/hero/hero-devices.jpg"
                    alt="Electro flagship smartphone, headphones, and smartwatch collection"
                    fill
                    priority
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </HeroReveal>
            </div>
          </div>
        </div>
      </section>

      {/* C. CATEGORY SECTION */}
      <CategoryShowcase />

      {/* D. FEATURED PRODUCTS */}
      <section className="section-spacing bg-surface border-y border-border">
        <div className="container-electro">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="text-start">
              <h2 className="heading-section mb-2">{t.featuredProducts}</h2>
              <p className="body-text text-secondary/70">
                {t.featuredProductsDesc}
              </p>
            </div>
            <Link
              href="/shop"
              className="button-text inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <span>{t.viewAll}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* E. PROMOTIONAL BANNER */}
      <section className="section-spacing bg-background">
        <div className="container-electro">
          <FadeIn>
            <div className="rounded-3xl bg-accent border border-primary/15 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 space-y-5 text-start">
                <span className="label-text inline-block rounded-full bg-background px-3.5 py-1.5 text-primary border border-primary/20">
                  {t.promoBadge}
                </span>
                <h2 className="heading-section">{t.promoTitle}</h2>
                <p className="body-text text-secondary/80 max-w-md">
                  {t.promoDesc}
                </p>
                <div className="pt-2">
                  <Link href="/category/headphones" className="btn-primary">
                    <span>{t.shopHeadphones}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[280px]">
                <Image
                  src="/images/hero/promo-audio.jpg"
                  alt="Wireless studio noise-cancelling headphones"
                  fill
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* F. NEW ARRIVALS */}
      <section className="section-spacing bg-surface border-t border-border">
        <div className="container-electro">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="text-start">
              <h2 className="heading-section mb-2">{t.newArrivals}</h2>
              <p className="body-text text-secondary/70">{t.newArrivalsDesc}</p>
            </div>
            <Link
              href="/shop?filter=new"
              className="button-text inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <span>{t.exploreNewArrivals}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* G. BEST SELLERS */}
      <section className="section-spacing bg-background border-t border-border">
        <div className="container-electro">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="text-start">
              <h2 className="heading-section mb-2">{t.bestSellers}</h2>
              <p className="body-text text-secondary/70">{t.bestSellersDesc}</p>
            </div>
            <Link
              href="/shop?filter=bestseller"
              className="button-text inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <span>{t.shopBestSellers}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* H. WHY CHOOSE US */}
      <section className="section-spacing bg-background border-t border-border">
        <div className="container-electro">
          <FadeIn className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="heading-section mb-3">{t.whyChooseTitle}</h2>
            <p className="body-text text-secondary/70">{t.whyChooseDesc}</p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {t.trustItems.map((item, idx) => {
              const Icon = TRUST_ICONS[idx];
              return (
                <FadeIn key={item.title} delay={idx * 0.04}>
                  <div className="h-full rounded-2xl border border-border bg-surface p-6 space-y-3 text-start">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="heading-sub">{item.title}</h3>
                    <p className="small-text text-secondary/70">
                      {item.description}
                    </p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* I. NEWSLETTER */}
      <NewsletterSection />
    </>
  );
}
