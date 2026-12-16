"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { CartItem, Product } from "@/types/store";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

interface StickyBottomMiniCartProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product;
  localizedName?: string;
  cartItem?: CartItem;
  thumbnailUrl?: string;
  unitPrice?: number;
  maxStock?: number;
  onUpdateQuantity?: (nextQty: number) => void;
}

const AUTO_DISMISS_MS = 4500;

export function StickyBottomMiniCart({
  isOpen,
  onClose,
}: StickyBottomMiniCartProps) {
  const { cart, cartCount, cartSubtotal } = useStore();
  const { language, formatLocalizedPrice } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isAr = language === "ar";

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const showToast = mounted && isOpen && cart.length > 0;

  // Auto-dismiss after 4.5s and reset timer whenever cartCount/cartSubtotal updates
  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(() => {
      onClose();
    }, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [showToast, cartCount, cartSubtotal, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {showToast && (
        <motion.div
          key="floating-mini-cart-toast"
          role="status"
          aria-live="polite"
          aria-label={isAr ? "إشعار السلة" : "Cart notification"}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
          transition={{
            duration: prefersReduced ? 0.01 : 0.24,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="electro-mini-cart-toast fixed inset-x-0 bottom-0 z-[70] flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pointer-events-none"
        >
          <div className="pointer-events-auto w-full max-w-[460px] rounded-2xl border border-border bg-background px-4 py-3 sm:px-5 sm:py-3.5 shadow-[0_14px_40px_rgba(23,23,23,0.14)] flex items-center justify-between gap-4">
            {/* Left Side: Orange Cart Icon + Item Count + Total Amount */}
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary border border-primary/15">
                <ShoppingCart className="h-4 w-4" />
              </span>
              <div className="min-w-0 text-start">
                <p className="small-text font-semibold text-secondary leading-tight whitespace-nowrap">
                  {cartCount}{" "}
                  {isAr
                    ? cartCount === 1
                      ? "منتج"
                      : "منتجات"
                    : cartCount === 1
                      ? "Item"
                      : "Items"}
                </p>
                <p className="price text-sm text-secondary/80 leading-tight mt-0.5 whitespace-nowrap">
                  {formatLocalizedPrice(cartSubtotal)}
                </p>
              </div>
            </div>

            {/* Right Side: View Cart + Arrow */}
            <Link
              href="/cart"
              onClick={onClose}
              className="button-text inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-primary hover:bg-accent transition-colors shrink-0 whitespace-nowrap"
            >
              <span>{isAr ? "عرض السلة" : "View Cart"}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
