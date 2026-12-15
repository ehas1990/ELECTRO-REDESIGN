"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useLanguage } from "@/context/LanguageContext";

export default function LoginPage() {
  const router = useRouter();
  const { loginUser } = useStore();
  const { t } = useLanguage();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(t.loginError);
      return;
    }
    if (mode === "register" && !name.trim()) {
      setError(t.registerNameError);
      return;
    }
    setError("");
    loginUser(email.trim(), mode === "register" ? name.trim() : undefined);
    router.push("/account");
  };

  return (
    <div className="container-electro py-12 sm:py-16">
      <div className="max-w-md mx-auto rounded-3xl border border-border bg-surface p-7 sm:p-9 text-start">
        <div className="grid grid-cols-2 rounded-xl bg-background p-1 border border-border mb-6">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg py-2.5 button-text transition-colors cursor-pointer ${
              mode === "login"
                ? "bg-secondary text-background"
                : "text-secondary/70 hover:text-secondary"
            }`}
          >
            {t.signIn}
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-lg py-2.5 button-text transition-colors cursor-pointer ${
              mode === "register"
                ? "bg-secondary text-background"
                : "text-secondary/70 hover:text-secondary"
            }`}
          >
            {t.createAccount}
          </button>
        </div>

        <h1 className="heading-card mb-2">
          {mode === "login" ? t.welcomeBack : t.joinElectro}
        </h1>
        <p className="body-text text-secondary/70 mb-6">
          {mode === "login" ? t.loginDesc : t.registerDesc}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="label-text block mb-1.5">{t.fullName}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="label-text block mb-1.5">
              {t.emailAddress}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text block mb-1.5">{t.password}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          {error && <p className="small-text text-primary">{error}</p>}

          <button type="submit" className="btn-primary w-full">
            <span>{mode === "login" ? t.signIn : t.createAccount}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
}
