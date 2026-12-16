"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { ResponsiveProductGrid } from "@/components/product/ResponsiveProductGrid";
import { FadeIn } from "@/components/ui/MotionPrimitives";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { HeroSection3D } from "@/components/home/HeroSection3D";
import { BrandShowcase } from "@/components/home/BrandShowcase";
import { useLanguage } from "@/context/LanguageContext";

export function HomePageClient() {
  const { t } = useLanguage();

  const featuredProducts = PRODUCTS.filter((p) => p.isFeatured).slice(0, 4);
  const newArrivals = PRODUCTS.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);

  return (
    <>
      {/* B. IMMERSIVE 3D HOMEPAGE HERO SECTION */}
      <HeroSection3D />

      {/* C. CATEGORY SECTION */}
      <CategoryShowcase />

      {/* D. FEATURED PRODUCTS */}
      <section className="section-spacing bg-surface border-y border-border overflow-x-clip">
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

          <ResponsiveProductGrid products={featuredProducts} />
        </div>
      </section>

      {/* E. PROMOTIONAL BANNER */}
      <section className="section-spacing bg-background">
        <div className="container-electro">
          <FadeIn>
            <div className="electro-studio-audio-banner rounded-3xl bg-accent border border-primary/15 overflow-hidden grid grid-cols-2 lg:grid-cols-12 items-stretch lg:items-center">
              <div className="col-span-1 lg:col-span-6 p-4 sm:p-8 lg:p-14 space-y-2.5 sm:space-y-4 lg:space-y-5 text-start flex flex-col justify-center min-w-0">
                <span className="label-text inline-block w-fit rounded-full bg-background px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs text-primary border border-primary/20">
                  {t.promoBadge}
                </span>
                <h2 className="font-display font-semibold tracking-tight text-secondary text-base leading-snug sm:text-2xl lg:text-[40px] lg:leading-[1.15]">
                  {t.promoTitle}
                </h2>
                <p className="body-text text-secondary/80 max-w-md text-xs sm:text-sm lg:text-base line-clamp-3 sm:line-clamp-none">
                  {t.promoDesc}
                </p>
                <div className="pt-1 lg:pt-2">
                  <Link
                    href="/category/headphones"
                    className="btn-primary w-fit px-3 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 text-xs sm:text-sm whitespace-nowrap"
                  >
                    <span>{t.shopHeadphones}</span>
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 rtl:rotate-180 shrink-0" />
                  </Link>
                </div>
              </div>

              <div className="col-span-1 lg:col-span-6 relative h-full min-h-[190px] sm:min-h-[260px] lg:min-h-[280px] overflow-hidden">
                <Image
                  src="/images/hero/promo-audio.jpg"
                  alt="Wireless studio noise-cancelling headphones"
                  fill
                  sizes="(max-width: 1023px) 50vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* F. NEW ARRIVALS */}
      <section className="section-spacing bg-surface border-t border-border overflow-x-clip">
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

          <ResponsiveProductGrid products={newArrivals} />
        </div>
      </section>

      {/* G. BEST SELLERS */}
      <section className="section-spacing bg-background border-t border-border overflow-x-clip">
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

          <ResponsiveProductGrid products={bestSellers} />
        </div>
      </section>

      {/* H. SHOP BY BRAND (3D ANIMATED INTERACTIVE SHOWCASE) */}
      <BrandShowcase />
    </>
  );
}
