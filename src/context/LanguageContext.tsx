"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CATEGORY_TRANSLATIONS,
  PRODUCT_TRANSLATIONS,
  UI_TEXT,
  type Language,
} from "@/i18n/translations";
import type { Category, Product } from "@/types/store";

interface LanguageContextValue {
  language: Language;
  isRtl: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (typeof UI_TEXT)["en"];
  formatLocalizedPrice: (amount: number) => string;
  getLocalizedCategory: (cat: Category) => { name: string; description: string };
  getLocalizedProduct: (prod: Product) => {
    name: string;
    shortDescription: string;
    description: string;
  };
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "electro_language_v1";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "ar" || saved === "en") {
        setLanguageState(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";
      } else {
        document.documentElement.lang = "en";
        document.documentElement.dir = "ltr";
      }
    } catch {
      document.documentElement.lang = "en";
      document.documentElement.dir = "ltr";
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "ar" : "en");
  }, [language, setLanguage]);

  const formatLocalizedPrice = useCallback(
    (amount: number) => {
      if (language === "ar") {
        return `${amount.toFixed(3)} ر.ع.`;
      }
      return `OMR ${amount.toFixed(3)}`;
    },
    [language]
  );

  const getLocalizedCategory = useCallback(
    (cat: Category) => {
      if (language === "ar" && CATEGORY_TRANSLATIONS[cat.slug]) {
        return CATEGORY_TRANSLATIONS[cat.slug];
      }
      return { name: cat.name, description: cat.description };
    },
    [language]
  );

  const getLocalizedProduct = useCallback(
    (prod: Product) => {
      if (language === "ar" && PRODUCT_TRANSLATIONS[prod.id]) {
        return PRODUCT_TRANSLATIONS[prod.id];
      }
      return {
        name: prod.name,
        shortDescription: prod.shortDescription,
        description: prod.description,
      };
    },
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      isRtl: language === "ar",
      setLanguage,
      toggleLanguage,
      t: UI_TEXT[language],
      formatLocalizedPrice,
      getLocalizedCategory,
      getLocalizedProduct,
    }),
    [
      language,
      setLanguage,
      toggleLanguage,
      formatLocalizedPrice,
      getLocalizedCategory,
      getLocalizedProduct,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return ctx;
}
