"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const CONTACT_ICONS = [MapPin, Phone, Mail, Clock];

export default function ContactPage() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(t.contactError);
      return;
    }
    setError("");
    setSubmitted(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <div className="container-electro py-10 sm:py-16 text-start">
      <div className="max-w-2xl mb-10">
        <span className="label-text inline-block rounded-full bg-accent px-3.5 py-1.5 text-primary border border-primary/20 mb-3">
          {t.contactBadge}
        </span>
        <h1 className="heading-section mb-3">{t.contactTitle}</h1>
        <p className="body-text text-secondary/75">{t.contactDesc}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          {t.contactInfoCards.map((item, idx) => {
            const Icon = CONTACT_ICONS[idx];
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="heading-sub mb-1">{item.title}</h2>
                  <p className="body-text text-secondary/75">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-border bg-background p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="heading-card">{t.messageReceived}</h2>
                <p className="body-text text-secondary/75 max-w-md mx-auto">
                  {t.messageReceivedDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-outline"
                >
                  {t.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="heading-card mb-2">{t.sendMessageTitle}</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text block mb-1.5">
                      {t.fullNameReq}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text block mb-1.5">
                      {t.emailReq}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="label-text block mb-1.5">{t.subject}</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.subjectPlaceholder}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-text block mb-1.5">
                    {t.messageReq}
                  </label>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    className="input-field"
                  />
                </div>

                {error && <p className="small-text text-primary">{error}</p>}

                <button type="submit" className="btn-primary">
                  <Send className="h-4 w-4" />
                  <span>{t.sendMessageBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
