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
  const megaRef = useRef<HTMLDivElement>(null);
  const megaPanelRef = useRef<HTMLDivElement>(null);
  const megaCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMegaMenu = () => {
    if (megaCloseTimerRef.current) {
      clearTimeout(megaCloseTimerRef.current);
      megaCloseTimerRef.current = null;
    }
    setMegaOpen(true);
  };

  const scheduleCloseMegaMenu = () => {
    if (megaCloseTimerRef.current) clearTimeout(megaCloseTimerRef.current);
    megaCloseTimerRef.current = setTimeout(() => {
      setMegaOpen(false);
    }, 120);
  };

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
      const clickedInTrigger =
        megaRef.current && megaRef.current.contains(e.target as Node);
      const clickedInPanel =
        megaPanelRef.current && megaPanelRef.current.contains(e.target as Node);
      if (!clickedInTrigger && !clickedInPanel) {
        setMegaOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMegaOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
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
            ref={megaRef}
            className="relative"
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMegaMenu}
          >
            <button
              type="button"
              onClick={() => (megaOpen ? setMegaOpen(false) : openMegaMenu())}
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

      {/* Centered Viewport-Aware Apple-Inspired Mega Menu */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            ref={megaPanelRef}
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMegaMenu}
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="electro-mega-menu absolute inset-x-0 top-full z-50 flex justify-center px-3 sm:px-6 pt-2 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-[980px] rounded-2xl border border-border bg-background/98 backdrop-blur-md p-5 sm:p-6 lg:p-8 shadow-[0_24px_60px_rgba(23,23,23,0.12)] flex flex-col max-h-[calc(100dvh-130px)] overflow-hidden">
              <div className="flex items-center justify-between mb-4 sm:mb-5 pb-3.5 border-b border-border shrink-0">
                <span className="heading-sub text-secondary">
                  {t.browseCategories}
                </span>
                <Link
                  href="/shop"
                  onClick={() => setMegaOpen(false)}
                  className="small-text font-medium text-primary hover:underline flex items-center gap-1 shrink-0"
                >
                  <span>{t.viewAllProducts}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 overflow-y-auto overscroll-contain flex-1 min-h-0 pe-1">
                {CATEGORIES.map((cat) => {
                  const locCat = getLocalizedCategory(cat);
                  return (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMegaOpen(false)}
                      className="flex items-center gap-3.5 sm:gap-4 rounded-2xl p-2.5 sm:p-3 hover:bg-accent/70 transition-all duration-200 group text-start"
                    >
                      <div className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl bg-surface border border-border">
                        <Image
                          src={cat.image}
                          alt={locCat.name}
                          fill
                          sizes="56px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="nav-text font-semibold text-secondary group-hover:text-primary transition-colors truncate">
                          {locCat.name}
                        </div>
                        <div className="small-text text-secondary/65 line-clamp-2 mt-0.5 leading-snug">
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
                                className="flex items-center gap-3 rounded-xl px-3 py-2 small-text font-medium text-secondary hover:bg-accent/70 hover:text-primary transition-colors text-start"
                              >
                                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-surface border border-border">
                                  <Image
                                    src={cat.image}
                                    alt={locCat.name}
                                    fill
                                    sizes="36px"
                                    className="object-cover"
                                  />
                                </div>
                                <span className="truncate">{locCat.name}</span>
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
