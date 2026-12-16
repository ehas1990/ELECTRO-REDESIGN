"use client";

import React, { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, PRODUCTS, getCategoryBySlug } from "@/data/catalog";
import { CategorySlug, Product } from "@/types/store";
import { ProductCard } from "@/components/product/ProductCard";
import {
  MAX_COMPARE_PRODUCTS,
  ShopCompareModal,
} from "@/components/shop/ShopCompareModal";
import { useLanguage } from "@/context/LanguageContext";
import { useStore } from "@/context/StoreContext";

const COMPARE_STORAGE_KEY = "electro-shop-compare-ids";

interface ProductCatalogViewProps {
  title?: string;
  description?: string;
  lockedCategory?: CategorySlug;
  initialFilter?: "all" | "new" | "bestseller";
  initialQuery?: string;
  initialBrand?: string;
  isSearchPage?: boolean;
  enableCompare?: boolean;
}

export function ProductCatalogView({
  lockedCategory,
  initialFilter = "all",
  initialQuery = "",
  initialBrand,
  isSearchPage = false,
  enableCompare = false,
}: ProductCatalogViewProps) {
  const { language, t, formatLocalizedPrice, getLocalizedCategory, getLocalizedProduct } =
    useLanguage();
  const { showToast } = useStore();

  const availableBrands = useMemo(() => {
    const base = lockedCategory
      ? PRODUCTS.filter((p) => p.category === lockedCategory)
      : PRODUCTS;
    return Array.from(new Set(base.map((p) => p.brand))).sort();
  }, [lockedCategory]);

  const matchedInitialBrand = useMemo(() => {
    if (!initialBrand) return undefined;
    const target = initialBrand.trim().toLowerCase();
    return availableBrands.find((b) => b.toLowerCase() === target);
  }, [initialBrand, availableBrands]);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    lockedCategory ?? "all"
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() =>
    matchedInitialBrand ? [matchedInitialBrand] : []
  );

  useEffect(() => {
    if (matchedInitialBrand) {
      setSelectedBrands([matchedInitialBrand]);
    } else if (initialBrand === undefined) {
      // Preserve user's manual selections when no initialBrand prop is provided
    }
  }, [matchedInitialBrand, initialBrand]);
  const [maxPrice, setMaxPrice] = useState<number>(700);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [collectionFilter, setCollectionFilter] = useState<
    "all" | "new" | "bestseller"
  >(initialFilter);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [query, setQuery] = useState<string>(initialQuery);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Shop-only Compare state (persisted in localStorage)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareHydrated, setCompareHydrated] = useState(false);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  useEffect(() => {
    if (!enableCompare || typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validIds = parsed
            .filter((id): id is string => typeof id === "string")
            .filter((id) => PRODUCTS.some((p) => p.id === id))
            .slice(0, MAX_COMPARE_PRODUCTS);
          setCompareIds(validIds);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setCompareHydrated(true);
    }
  }, [enableCompare]);

  useEffect(() => {
    if (!enableCompare || !compareHydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore storage write errors
    }
  }, [compareIds, compareHydrated, enableCompare]);

  const comparedProducts = useMemo(
    () =>
      compareIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [compareIds]
  );

  const handleOpenCompare = (product: Product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) return prev;
      if (prev.length >= MAX_COMPARE_PRODUCTS) {
        showToast(
          language === "ar"
            ? "الحد الأقصى للمقارنة هو 4 منتجات."
            : "Maximum of 4 products can be compared."
        );
        return prev;
      }
      return [...prev, product.id];
    });
    setCompareModalOpen(true);
  };

  const handleAddCompareProduct = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId) || prev.length >= MAX_COMPARE_PRODUCTS) {
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleRemoveCompareProduct = (productId: string) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  };

  const handleClearCompare = () => {
    setCompareIds([]);
  };

  const lockedCatObj = lockedCategory
    ? getCategoryBySlug(lockedCategory)
    : undefined;
  const localizedLockedCat = lockedCatObj
    ? getLocalizedCategory(lockedCatObj)
    : undefined;

  const headingTitle = localizedLockedCat
    ? localizedLockedCat.name
    : isSearchPage
      ? initialQuery
        ? t.searchTitleQuery.replace("{query}", initialQuery)
        : t.searchTitle
      : t.shopTitle;

  const headingDesc = localizedLockedCat
    ? localizedLockedCat.description
    : isSearchPage
      ? initialQuery
        ? t.searchDescQuery.replace("{query}", initialQuery)
        : t.searchDesc
      : t.shopDesc;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (lockedCategory && p.category !== lockedCategory) return false;
      if (
        !lockedCategory &&
        selectedCategory !== "all" &&
        p.category !== selectedCategory
      )
        return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand))
        return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && !p.inStock) return false;
      if (collectionFilter === "new" && !p.isNewArrival) return false;
      if (collectionFilter === "bestseller" && !p.isBestSeller) return false;

      if (q) {
        const loc = getLocalizedProduct(p);
        const matches =
          p.name.toLowerCase().includes(q) ||
          loc.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          loc.shortDescription.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    switch (sortBy) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list = [...list].sort(
          (a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0)
        );
        break;
      default:
        list = [...list].sort(
          (a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)
        );
    }

    return list;
  }, [
    lockedCategory,
    selectedCategory,
    selectedBrands,
    maxPrice,
    inStockOnly,
    collectionFilter,
    sortBy,
    query,
    getLocalizedProduct,
  ]);

  const syncBrandUrl = (nextBrands: string[]) => {
    if (!enableCompare || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (nextBrands.length === 1) {
      url.searchParams.set("brand", nextBrands[0]);
    } else {
      url.searchParams.delete("brand");
    }
    window.history.replaceState({}, "", url.pathname + url.search);
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) => {
      const next = prev.includes(brand)
        ? prev.filter((b) => b !== brand)
        : [...prev, brand];
      syncBrandUrl(next);
      return next;
    });
  };

  const resetFilters = () => {
    if (!lockedCategory) setSelectedCategory("all");
    setSelectedBrands([]);
    syncBrandUrl([]);
    setMaxPrice(700);
    setInStockOnly(false);
    setCollectionFilter("all");
    setQuery("");
    setSortBy("featured");
  };

  const FilterPanel = (
    <div className="space-y-6 text-start">
      {/* Collection */}
      <div>
        <h3 className="heading-sub mb-3">{t.collection}</h3>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: t.all },
            { id: "new", label: t.newArrivals },
            { id: "bestseller", label: t.bestSellers },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setCollectionFilter(item.id as "all" | "new" | "bestseller")
              }
              className={`rounded-xl px-3 py-1.5 small-text font-medium border transition-colors cursor-pointer ${
                collectionFilter === item.id
                  ? "bg-primary border-primary text-background"
                  : "bg-background border-border text-secondary hover:border-secondary"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      {!lockedCategory && (
        <div>
          <h3 className="heading-sub mb-3">{t.category}</h3>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`w-full text-start rounded-xl px-3 py-2 small-text font-medium transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-accent text-primary"
                  : "text-secondary/80 hover:bg-surface"
              }`}
            >
              {t.allCategoriesOpt}
            </button>
            {CATEGORIES.map((cat) => {
              const locCat = getLocalizedCategory(cat);
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`w-full text-start rounded-xl px-3 py-2 small-text font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat.slug
                      ? "bg-accent text-primary"
                      : "text-secondary/80 hover:bg-surface"
                  }`}
                >
                  {locCat.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="heading-sub">{t.maxPrice}</h3>
          <span className="small-text font-semibold text-primary">
            {formatLocalizedPrice(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={700}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label={t.maxPrice}
          className="w-full accent-primary cursor-pointer"
        />
        <div className="flex justify-between small-text text-secondary/55 mt-1">
          <span>{formatLocalizedPrice(10)}</span>
          <span>{formatLocalizedPrice(700)}</span>
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="heading-sub mb-3">{t.brand}</h3>
        <div className="space-y-2 max-h-56 overflow-y-auto pe-1">
          {availableBrands.map((brand) => (
            <label
              key={brand}
              className="flex items-center gap-2.5 small-text text-secondary cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2.5 small-text font-medium text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
          />
          <span>{t.inStockOnly}</span>
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="btn-outline w-full py-2.5"
      >
        {t.resetFilters}
      </button>
    </div>
  );

  return (
    <div className="container-electro py-10 sm:py-14">
      {/* Header Banner */}
      <div className="rounded-3xl bg-surface border border-border p-6 sm:p-10 mb-8 text-start">
        <h1 className="heading-section mb-2">{headingTitle}</h1>
        <p className="body-text text-secondary/75 max-w-2xl">{headingDesc}</p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden btn-outline py-2.5 px-4"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{t.filters}</span>
          </button>
          <p className="small-text text-secondary/70">
            {t.showing}{" "}
            <span className="font-semibold text-secondary">
              {filteredProducts.length}
            </span>{" "}
            {t.productsCountLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="input-field w-full sm:w-48 py-2 cursor-pointer"
          >
            <option value="featured">{t.sortFeatured}</option>
            <option value="price-asc">{t.sortPriceAsc}</option>
            <option value="price-desc">{t.sortPriceDesc}</option>
            <option value="rating">{t.sortRating}</option>
            <option value="newest">{t.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-2xl border border-border bg-background p-6">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onCompare={enableCompare ? handleOpenCompare : undefined}
                  isCompared={
                    enableCompare ? compareIds.includes(product.id) : false
                  }
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface p-12 text-center space-y-4">
              <h3 className="heading-card">{t.noMatchingTitle}</h3>
              <p className="body-text text-secondary/70 max-w-md mx-auto">
                {t.noMatchingDesc}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn-primary"
              >
                {t.clearAllFilters}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-secondary/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-background h-full overflow-y-auto p-6 border-e border-border">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-border">
              <h2 className="heading-sub">{t.filters}</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-secondary cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      {enableCompare && (
        <ShopCompareModal
          isOpen={compareModalOpen}
          onClose={() => setCompareModalOpen(false)}
          selectedProducts={comparedProducts}
          onAddProduct={handleAddCompareProduct}
          onRemoveProduct={handleRemoveCompareProduct}
          onClearAll={handleClearCompare}
        />
      )}
    </div>
  );
}
