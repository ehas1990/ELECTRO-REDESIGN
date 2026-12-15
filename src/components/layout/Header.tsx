"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Zap,
  ArrowRight,
} from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

export function Header() {
  const router = useRouter();
  const { cartCount, wishlist, user } = useStore();
  const {
    language,
    isRtl,
    toggleLanguage,
    t,
    formatLocalizedPrice,
    getLocalizedCategory,
    getLocalizedProduct,
  } = useLanguage();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter((p) => {
      const loc = getLocalizedProduct(p);
      return (
        p.name.toLowerCase().includes(q) ||
        loc.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
      );
    }).slice(0, 5);
  }, [searchQuery, getLocalizedProduct]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur-md border-b border-border">
      {/* Top Utility Bar */}
      <div className="bg-secondary text-background">
        <div className="container-electro flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-2 small-text text-background/90 min-w-0">
            <Zap className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{t.topPromo}</span>
          </div>

          <div className="flex items-center gap-3 small-text text-background/80 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-3">
              <Link
                href="/track-order"
                className="hover:text-primary transition-colors"
              >
                {t.trackOrder}
              </Link>
              <span className="text-background/35" aria-hidden="true">
                |
              </span>
              <Link
                href="/faq"
                className="hover:text-primary transition-colors"
              >
                {t.helpCenter}
              </Link>
              <span className="text-background/35" aria-hidden="true">
                |
              </span>
              <Link
                href="/contact"
                className="hover:text-primary transition-colors"
              >
                {t.contact}
              </Link>
              <span className="text-background/35" aria-hidden="true">
                |
              </span>
            </div>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={
                language === "en" ? "Switch to Arabic" : "Switch to English"
              }
              className="font-semibold text-background hover:text-primary transition-colors cursor-pointer"
            >
              {language === "en" ? "AR" : "EN"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="container-electro flex h-16 md:h-20 items-center justify-between gap-4">
        {/* Mobile Hamburger + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-secondary transition-colors cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            className="flex items-center shrink-0"
            aria-label="Electro Home"
          >
            <div className="relative flex items-center justify-center">
              <Image
                src="/images/electro-logo.png"
                alt="Electro"
                width={180}
                height={60}
                priority
                className="h-12 w-auto md:h-14 object-contain"
              />
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-7"
        >
          <Link
            href="/shop"
            className="nav-text text-secondary hover:text-primary transition-colors"
          >
            {t.shop}
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              aria-expanded={megaOpen}
              className="nav-text flex items-center gap-1 text-secondary hover:text-primary transition-colors py-2 cursor-pointer"
            >
              <span>{t.categories}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  megaOpen ? "rotate-180 text-primary" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {megaOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute start-1/2 -translate-x-1/2 rtl:translate-x-1/2 top-full pt-2 w-[720px]"
                >
                  <div className="rounded-2xl border border-border bg-background p-6 shadow-xl">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
                      <span className="heading-sub">{t.browseCategories}</span>
                      <Link
                        href="/shop"
                        onClick={() => setMegaOpen(false)}
                        className="small-text font-medium text-primary hover:underline flex items-center gap-1"
                      >
                        <span>{t.viewAllProducts}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {CATEGORIES.map((cat) => {
                        const locCat = getLocalizedCategory(cat);
                        return (
                          <Link
                            key={cat.slug}
                            href={`/category/${cat.slug}`}
                            onClick={() => setMegaOpen(false)}
                            className="flex items-center gap-3.5 rounded-xl p-2.5 hover:bg-accent transition-colors group text-start"
                          >
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface border border-border">
                              <Image
                                src={cat.image}
                                alt={locCat.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <div className="nav-text text-secondary group-hover:text-primary transition-colors">
                                {locCat.name}
                              </div>
                              <div className="small-text text-secondary/60 line-clamp-1">
                                {locCat.description}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/shop?filter=new"
            className="nav-text text-secondary hover:text-primary transition-colors"
          >
            {t.newArrivals}
          </Link>
          <Link
            href="/shop?filter=bestseller"
            className="nav-text text-secondary hover:text-primary transition-colors"
          >
            {t.bestSellers}
          </Link>
          <Link
            href="/about"
            className="nav-text text-secondary hover:text-primary transition-colors"
          >
            {t.about}
          </Link>
        </nav>

        {/* Desktop Search + Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Search */}
          <div ref={searchRef} className="relative hidden md:block w-64 xl:w-80">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/50" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchBtn}
                className="w-full rounded-xl border border-border bg-surface py-2.5 ps-10 pe-4 small-text text-secondary placeholder:text-secondary/50 outline-none focus:border-primary focus:bg-background transition-colors"
              />
            </form>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute end-0 top-full mt-2 w-full min-w-[320px] rounded-2xl border border-border bg-background p-2 shadow-xl z-50">
                {searchResults.length > 0 ? (
                  <>
                    {searchResults.map((item) => {
                      const locItem = getLocalizedProduct(item);
                      return (
                        <Link
                          key={item.id}
                          href={`/product/${item.slug}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface transition-colors text-start"
                        >
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface">
                            <Image
                              src={item.image}
                              alt={locItem.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="small-text font-medium text-secondary truncate">
                              {locItem.name}
                            </p>
                            <p className="small-text text-primary font-medium">
                              {formatLocalizedPrice(item.price)}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="mt-1 w-full rounded-xl bg-accent py-2 small-text font-medium text-primary hover:bg-primary hover:text-background transition-colors cursor-pointer"
                    >
                      {t.viewAllResultsFor} &ldquo;{searchQuery}&rdquo;
                    </button>
                  </>
                ) : (
                  <p className="p-3 small-text text-secondary/60 text-center">
                    {t.noMatchingProducts}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((s) => !s)}
            aria-label={t.searchBtn}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-secondary transition-colors cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Account */}
          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? t.myAccount : t.signIn}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-primary hover:text-primary transition-colors"
          >
            <User className="h-4 w-4" />
          </Link>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            aria-label={t.wishlist}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-primary hover:text-primary transition-colors"
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -end-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-secondary px-1 text-[11px] font-semibold text-background">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label={t.shoppingCart}
            className="relative flex h-10 items-center gap-2 rounded-xl bg-secondary px-3.5 text-background hover:bg-primary transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline button-text">{t.cart}</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-background">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-border bg-background"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="container-electro py-3 flex items-center gap-2"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchMobilePlaceholder}
                className="input-field py-2.5"
                autoFocus
              />
              <button type="submit" className="btn-primary py-2.5 px-4 shrink-0">
                {t.searchBtn}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-secondary/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: isRtl ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-background border-e border-border overflow-y-auto"
            >
              <div className="flex items-center justify-between p-5 border-b border-border">
                <span className="font-display text-xl font-semibold text-secondary">
                  {t.menuTitle}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-secondary cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-6">
                <div className="space-y-1">
                  {[
                    { label: t.home, href: "/" },
                    { label: t.shopAllProducts, href: "/shop" },
                    { label: t.newArrivals, href: "/shop?filter=new" },
                    { label: t.bestSellers, href: "/shop?filter=bestseller" },
                    { label: t.trackOrder, href: "/track-order" },
                    { label: t.aboutUs, href: "/about" },
                    { label: t.contactUs, href: "/contact" },
                    { label: t.faq, href: "/faq" },
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-xl px-3 py-2.5 nav-text text-secondary hover:bg-accent hover:text-primary transition-colors text-start"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                <div>
                  <p className="label-text text-secondary/55 uppercase tracking-wider px-3 mb-2">
                    {t.categories}
                  </p>
                  <div className="space-y-1">
                    {CATEGORIES.map((cat) => {
                      const locCat = getLocalizedCategory(cat);
                      return (
                        <Link
                          key={cat.slug}
                          href={`/category/${cat.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block rounded-xl px-3 py-2 small-text font-medium text-secondary hover:bg-surface transition-colors text-start"
                        >
                          {locCat.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex gap-2">
                  <Link
                    href={user ? "/account" : "/login"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-secondary flex-1 py-2.5"
                  >
                    {user ? t.myAccount : t.signIn}
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-outline py-2.5 px-4"
                  >
                    {t.wishlist}
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
