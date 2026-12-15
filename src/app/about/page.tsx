"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Cpu, Globe, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const PILLAR_ICONS = [BadgeCheck, Cpu, ShieldCheck, Globe];

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="container-electro py-10 sm:py-16 space-y-16 text-start">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="label-text inline-block rounded-full bg-accent px-3.5 py-1.5 text-primary border border-primary/20">
            {t.aboutBadge}
          </span>
          <h1 className="heading-hero">{t.aboutTitle}</h1>
          <p className="body-text text-secondary/75">{t.aboutP1}</p>
          <p className="body-text text-secondary/75">{t.aboutP2}</p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">
              <span>{t.exploreCatalog}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link href="/contact" className="btn-outline">
              <span>{t.contactOurTeam}</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-surface border border-border">
            <Image
              src="/images/hero/hero-devices.jpg"
              alt="Electro flagship electronics showcase"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {t.aboutPillars.map((item, idx) => {
          const Icon = PILLAR_ICONS[idx];
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-surface p-6 space-y-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="heading-sub">{item.title}</h2>
              <p className="small-text text-secondary/75">{item.text}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
