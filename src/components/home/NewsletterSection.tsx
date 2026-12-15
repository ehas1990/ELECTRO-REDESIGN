"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function NewsletterSection() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmed)) {
      setStatus("error");
      setMessage(t.newsletterError);
      return;
    }

    setStatus("success");
    setMessage(t.newsletterSuccess);
    setEmail("");
  };

  return (
    <section className="section-spacing border-t border-border bg-surface">
      <div className="container-electro">
        <div className="rounded-3xl bg-background border border-border p-8 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-2.5 text-start">
            <span className="label-text inline-block rounded-full bg-accent px-3 py-1 text-primary">
              {t.newsletterBadge}
            </span>
            <h2 className="heading-section">{t.newsletterTitle}</h2>
            <p className="body-text text-secondary/70">{t.newsletterDesc}</p>
          </div>

          <div className="w-full max-w-md">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== "idle") setStatus("idle");
                }}
                placeholder={t.newsletterPlaceholder}
                aria-label={t.emailAddress}
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary shrink-0">
                <span>{t.subscribe}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </form>

            {status === "error" && (
              <p className="mt-2.5 flex items-center gap-1.5 small-text text-primary">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{message}</span>
              </p>
            )}

            {status === "success" && (
              <p className="mt-2.5 flex items-center gap-1.5 small-text text-secondary font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                <span>{message}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
