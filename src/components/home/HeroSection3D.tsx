"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function HeroSection3D() {
  const { language, t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [canHover3D, setCanHover3D] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover3D(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Scroll-based subtle depth parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const scrollYShift = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);

  // Zero-rerender pointer 3D tilt & parallax
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const springCfg = { stiffness: 180, damping: 24, mass: 0.7 };
  const smoothX = useSpring(rawX, springCfg);
  const smoothY = useSpring(rawY, springCfg);

  const rotateX = useTransform(smoothY, [0, 1], [7, -7]);
  const rotateY = useTransform(smoothX, [0, 1], [-8, 8]);
  const floatBadgeX = useTransform(smoothX, [0, 1], [14, -14]);
  const floatBadgeY = useTransform(smoothY, [0, 1], [10, -10]);
  const floatChipX = useTransform(smoothX, [0, 1], [-12, 12]);
  const floatChipY = useTransform(smoothY, [0, 1], [-8, 8]);

  const glowX = useTransform(smoothX, [0, 1], [15, 85]);
  const glowY = useTransform(smoothY, [0, 1], [15, 85]);
  const ambientGlow = useMotionTemplate`radial-gradient(520px circle at ${glowX}% ${glowY}%, rgba(247, 90, 19, 0.22), rgba(247, 90, 19, 0.06) 45%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHover3D || prefersReduced || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    rawX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    rawY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
  };

  const handleMouseLeave = () => {
    rawX.set(0.5);
    rawY.set(0.5);
  };

  // Touch-friendly 3D tilt for mobile/tablet
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (prefersReduced || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (prefersReduced || !touchStartRef.current || e.touches.length !== 1)
      return;
    const dx = e.touches[0].clientX - touchStartRef.current.x;
    const dy = e.touches[0].clientY - touchStartRef.current.y;
    rawX.set(Math.max(0.1, Math.min(0.9, 0.5 + dx / 220)));
    rawY.set(Math.max(0.1, Math.min(0.9, 0.5 + dy / 220)));
  };
  const handleTouchEnd = () => {
    touchStartRef.current = null;
    rawX.set(0.5);
    rawY.set(0.5);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden bg-secondary text-background border-b border-border/20"
    >
      {/* Layered Gradient & Ambient Studio Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 80% 20%, rgba(247, 90, 19, 0.16) 0%, rgba(23, 23, 23, 0) 55%), radial-gradient(80% 70% at 15% 85%, rgba(250, 250, 248, 0.05) 0%, rgba(23, 23, 23, 0) 60%)",
        }}
      />

      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ background: ambientGlow }}
          className="pointer-events-none absolute inset-0 hidden md:block"
        />
      )}

      <div className="container-electro relative z-10 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-6 space-y-6 text-start">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="label-text inline-flex items-center gap-2 rounded-full bg-primary/15 px-3.5 py-1.5 text-primary border border-primary/30">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t.heroBadge}</span>
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ color: "#FAFAF8" }}
              className="heading-hero"
            >
              {t.heroTitle}
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ color: "rgba(250, 250, 248, 0.85)" }}
              className="body-text max-w-xl"
            >
              {t.heroDesc}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.18,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 pt-2"
            >
              <motion.div
                whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              >
                <Link href="/shop" className="btn-primary w-full sm:w-auto">
                  <span>{t.shopNow}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </motion.div>

              <motion.div
                whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              >
                <Link
                  href="/category/smartphones"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-background/30 bg-transparent px-6 py-3.5 button-text text-background hover:bg-background hover:text-secondary hover:border-background transition-colors w-full sm:w-auto"
                >
                  <span>{t.exploreProducts}</span>
                </Link>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Interactive 3D Product Showcase */}
          <div className="lg:col-span-6">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                perspective: 1200,
                y: prefersReduced ? 0 : scrollYShift,
                scale: prefersReduced ? 1 : scrollScale,
              }}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="relative mx-auto w-full max-w-2xl"
            >
              {/* Soft Glow Backdrop Behind 3D Device Stage */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[36px] opacity-60 blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle at 50% 50%, rgba(247, 90, 19, 0.26), transparent 70%)",
                }}
              />

              {/* 3D Tilting & Floating Main Device Card */}
              <motion.div
                style={
                  prefersReduced
                    ? undefined
                    : {
                        rotateX,
                        rotateY,
                        transformStyle: "preserve-3d",
                      }
                }
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        y: [0, -8, 0],
                      }
                }
                transition={
                  prefersReduced
                    ? undefined
                    : {
                        duration: 5.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                }
                className="relative will-change-transform"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-background/20 bg-surface shadow-2xl">
                  <Image
                    src="/images/hero/hero-devices.jpg"
                    alt="Electro flagship smartphone, headphones, and smartwatch collection"
                    fill
                    priority
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    className="object-cover"
                  />
                  {/* Subtle edge lighting sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-background/20"
                  />
                </div>

                {/* Independent Floating Spec Card (Top Start) */}
                <motion.div
                  style={
                    prefersReduced
                      ? undefined
                      : {
                          x: floatBadgeX,
                          y: floatBadgeY,
                          transform: "translateZ(36px)",
                        }
                  }
                  animate={
                    prefersReduced
                      ? undefined
                      : { y: [0, -6, 0] }
                  }
                  transition={
                    prefersReduced
                      ? undefined
                      : {
                          duration: 4.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                  className="hidden sm:flex items-center gap-2.5 absolute -top-4 -start-4 z-20 rounded-2xl border border-background/20 bg-secondary/90 px-4 py-2.5 backdrop-blur-md shadow-xl"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
                  <div className="text-start">
                    <p className="label-text text-background font-semibold">
                      {language === "ar" ? "أداء رائد" : "Flagship Titanium"}
                    </p>
                    <p className="small-text text-background/65">
                      {language === "ar"
                        ? "شاشات OLED 120Hz"
                        : "120Hz ProMotion · 5G"}
                    </p>
                  </div>
                </motion.div>

                {/* Independent Floating Pill (Bottom End) */}
                <motion.div
                  style={
                    prefersReduced
                      ? undefined
                      : {
                          x: floatChipX,
                          y: floatChipY,
                          transform: "translateZ(28px)",
                        }
                  }
                  animate={
                    prefersReduced
                      ? undefined
                      : { y: [0, 6, 0] }
                  }
                  transition={
                    prefersReduced
                      ? undefined
                      : {
                          duration: 4.8,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                  className="hidden sm:flex items-center gap-2 absolute -bottom-4 -end-3 z-20 rounded-2xl border border-primary/30 bg-accent px-4 py-2.5 text-secondary shadow-xl"
                >
                  <span className="label-text font-semibold text-primary">
                    {language === "ar" ? "توصيل سريع" : "Same-Day Muscat"}
                  </span>
                  <span className="small-text text-secondary/75">·</span>
                  <span className="small-text font-medium text-secondary">
                    {language === "ar" ? "ضمان رسمي" : "Official Warranty"}
                  </span>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
