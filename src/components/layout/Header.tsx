"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  const [mobileCatsOpen, setMobileCatsOpen] = useState(true);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock background scroll & support Escape key when full-screen mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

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
    <>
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
              className="inline-flex items-center gap-1.5 font-semibold text-background hover:text-primary transition-colors cursor-pointer shrink-0"
            >
              {language === "en" ? (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 16"
                    className="h-3.5 w-5 rounded-[2px] shrink-0 overflow-hidden"
                  >
                    <rect width="17.5" height="5.33" x="6.5" y="0" fill="#00732F" />
                    <rect width="17.5" height="5.34" x="6.5" y="5.33" fill="#FFFFFF" />
                    <rect width="17.5" height="5.33" x="6.5" y="10.67" fill="#000000" />
                    <rect width="6.5" height="16" x="0" y="0" fill="#FF0000" />
                  </svg>
                  <span>AE</span>
                </>
              ) : (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 16"
                    className="h-3.5 w-5 rounded-[2px] shrink-0 overflow-hidden"
                  >
                    <rect width="24" height="5.33" y="0" fill="#FF9933" />
                    <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
                    <rect width="24" height="5.33" y="10.67" fill="#138808" />
                    <circle
                      cx="12"
                      cy="8"
                      r="1.9"
                      fill="none"
                      stroke="#000080"
                      strokeWidth="0.7"
                    />
                  </svg>
                  <span>EN</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="container-electro flex h-16 md:h-20 items-center justify-between gap-2 sm:gap-4">
        {/* Logo (Left) */}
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
              className="h-9 w-auto sm:h-11 md:h-14 object-contain"
            />
          </div>
        </Link>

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

        {/* Desktop Search + Actions (Mobile Order: Search | User | Wishlist | Cart | Hamburger) */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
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
            className="md:hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-secondary transition-colors cursor-pointer shrink-0"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Account */}
          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? t.myAccount : t.signIn}
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-primary hover:text-primary transition-colors shrink-0"
          >
            <User className="h-4 w-4" />
          </Link>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            aria-label={t.wishlist}
            className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-primary hover:text-primary transition-colors shrink-0"
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -end-1.5 flex h-4 min-w-[16px] sm:h-5 sm:min-w-[20px] items-center justify-center rounded-full bg-secondary px-1 text-[10px] sm:text-[11px] font-semibold text-background">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label={t.shoppingCart}
            className="relative flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-xl bg-secondary px-2.5 sm:px-3.5 text-background hover:bg-primary transition-colors shrink-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline button-text">{t.cart}</span>
            <span className="flex h-4 min-w-[16px] sm:h-5 sm:min-w-[20px] items-center justify-center rounded-full bg-primary px-1 sm:px-1.5 text-[10px] sm:text-[11px] font-semibold text-background">
              {cartCount}
            </span>
          </Link>

          {/* Mobile Hamburger Menu (Far Right) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border text-secondary hover:border-secondary transition-colors cursor-pointer shrink-0"
          >
            <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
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

    </header>

      {/* Full-Screen Mobile Menu rendered via Portal to avoid header backdrop-filter stacking trap */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] lg:hidden w-screen h-[100dvh] bg-background flex flex-col overflow-hidden"
                role="dialog"
                aria-modal="true"
                aria-label={t.menuTitle}
              >
                <motion.div
                  initial={{ x: isRtl ? "100%" : "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: isRtl ? "100%" : "-100%" }}
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  className="flex h-full w-full flex-col overflow-y-auto bg-background"
                >
                  <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
                    <span className="font-display text-xl font-semibold text-secondary">
                      {t.menuTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      aria-label="Close menu"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-secondary hover:bg-secondary hover:text-background transition-colors cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex-1 p-5 space-y-6 overflow-y-auto">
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
                          className="block rounded-xl px-3 py-3 nav-text text-secondary hover:bg-accent hover:text-primary transition-colors text-start"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>

                    <div className="border-t border-border pt-4">
                      <button
                        type="button"
                        onClick={() => setMobileCatsOpen((o) => !o)}
                        aria-expanded={mobileCatsOpen}
                        className="w-full flex items-center justify-between px-3 py-2 label-text text-secondary/70 uppercase tracking-wider cursor-pointer"
                      >
                        <span>{t.categories}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            mobileCatsOpen ? "rotate-180 text-primary" : ""
                          }`}
                        />
                      </button>
                      {mobileCatsOpen && (
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {CATEGORIES.map((cat) => {
                            const locCat = getLocalizedCategory(cat);
                            return (
                              <Link
                                key={cat.slug}
                                href={`/category/${cat.slug}`}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block rounded-xl px-3 py-2.5 small-text font-medium text-secondary hover:bg-surface transition-colors text-start"
                              >
                                {locCat.name}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-border flex gap-3">
                      <Link
                        href={user ? "/account" : "/login"}
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-secondary flex-1 py-3"
                      >
                        {user ? t.myAccount : t.signIn}
                      </Link>
                      <Link
                        href="/wishlist"
                        onClick={() => setMobileMenuOpen(false)}
                        className="btn-outline py-3 px-5"
                      >
                        {t.wishlist}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
