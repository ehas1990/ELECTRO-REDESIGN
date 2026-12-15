"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function FAQPage() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="container-electro py-10 sm:py-16 text-start">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <span className="label-text inline-block rounded-full bg-accent px-3.5 py-1.5 text-primary border border-primary/20 mb-3">
            {t.faqBadge}
          </span>
          <h1 className="heading-section mb-3">{t.faqTitle}</h1>
          <p className="body-text text-secondary/75">{t.faqDesc}</p>
        </div>

        <div className="space-y-3">
          {t.faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-border bg-background overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-start cursor-pointer hover:bg-surface/60 transition-colors"
                >
                  <span className="product-title">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-secondary/60 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 body-text text-secondary/75 border-t border-border/60">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-3xl border border-border bg-surface p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="heading-card mb-1">{t.stillNeedHelp}</h2>
            <p className="body-text text-secondary/70">{t.muscatTeamHelp}</p>
          </div>
          <Link href="/contact" className="btn-primary shrink-0">
            <span>{t.contactSupport}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}
