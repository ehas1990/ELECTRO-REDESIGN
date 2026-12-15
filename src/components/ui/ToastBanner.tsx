"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function ToastBanner() {
  const { toastMessage } = useStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 pointer-events-none"
    >
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-secondary px-4 py-3 text-background shadow-lg border border-border/20"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            <span className="small-text font-medium text-background">
              {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
