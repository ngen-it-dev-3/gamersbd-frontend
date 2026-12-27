"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  FileText,
  ShoppingBag,
  KeyRound,
  Truck,
  RotateCcw,
  ShieldAlert,
  Mail,
  MapPin,
  ChevronRight,
  Home,
} from "lucide-react";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import { usePublicSiteSettings } from "@/app/contexts/usePublicSiteSettings";
import { useLanguage } from "@/app/contexts/languageContext";

function useResolvedDarkMode(): boolean {
  const { resolvedTheme, theme } = useTheme();
  const [domDark, setDomDark] = useState(false);

  useEffect(() => {
    const readDomTheme = () => {
      if (typeof document === "undefined") return false;
      const root = document.documentElement;
      return (
        root.getAttribute("data-theme") === "dark" ||
        root.classList.contains("dark")
      );
    };

    setDomDark(readDomTheme());

    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setDomDark(readDomTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, [resolvedTheme, theme]);

  return (
    resolvedTheme === "dark" ||
    theme === "dark" ||
    (resolvedTheme !== "light" && domDark)
  );
}

const TermsAndConditionsPage = () => {
  const isDark = useResolvedDarkMode();
  const pathname = usePathname();
  const storefrontTheme = getStorefrontTheme(pathname);
  const { settings } = usePublicSiteSettings();
  const { t } = useLanguage();

  const brandName = settings?.siteName?.trim() || "GamersBD";
  const supportEmail =
    settings?.contactEmail?.trim() || "support@gamersbd.com";
  const supportAddress =
    settings?.contactAddress?.trim() ||
    "Mahfuza Tower (5th Floor), 36 - 37, Probal Housing, Ring Road, Adabor, Mohammadpur, Dhaka 1207";

  const pageStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#121318" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
    ["--storefront-accent" as string]: storefrontTheme.accent,
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#1e2028" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const sections = [
    {
      icon: FileText,
      title: t("1. Acceptance of Terms"),
      body: t(
        "By accessing or purchasing from {brand}, you agree to be bound by these Terms & Conditions, our Return Policy, and all applicable laws and regulations. If you do not agree with any part of these terms, please discontinue using the website and services.",
      ).replace("{brand}", brandName),
      bullets: [
        t("You must be at least 18 years old, or have permission from a parent or legal guardian, to place an order."),
        t("We may update these terms periodically; continued use after changes are posted constitutes acceptance."),
      ],
    },
    {
      icon: ShoppingBag,
      title: t("2. Accounts, Orders & Pricing"),
      body: t(
        "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account.",
      ),
      bullets: [
        t("All product prices, promotions, and availability are subject to change without prior notice until an order is confirmed."),
        t("We reserve the right to cancel or limit orders suspected of fraud, unauthorized resale, or pricing/stock errors, with a full refund if payment was already collected."),
        t("Please provide accurate shipping, contact, and billing details so your order can be processed without delay."),
      ],
    },
    {
      icon: KeyRound,
      title: t("3. Digital Codes, Gift Cards & Accounts"),
      body: t(
        "Digital products—including game keys, activation codes, top-ups, subscriptions, and gift cards—are subject to publisher and platform terms.",
      ),
      bullets: [
        t("Ensure your account region, platform, and device compatibility match the product description before purchasing."),
        t("Once a digital code is viewed, revealed, delivered, or redeemed, it cannot be cancelled, exchanged, or refunded except where required by law."),
      ],
    },
    {
      icon: Truck,
      title: t("4. Shipping & Delivery"),
      body: t(
        "Estimated delivery windows are provided for guidance and may vary due to courier delays, weather, holidays, or customs/regional factors.",
      ),
      bullets: [
        t("Risk of loss or damage passes to you upon delivery to the specified shipping address or pickup point."),
        t("Please inspect packages upon arrival and report transit damage or missing items promptly."),
      ],
    },
    {
      icon: RotateCcw,
      title: t("5. Returns, Exchanges & Refunds"),
      body: t(
        "Returns, exchanges, and refunds are governed by our Return & Refund Policy. Please review eligibility rules and non-returnable categories before requesting a return.",
      ),
      bullets: [],
    },
    {
      icon: ShieldAlert,
      title: t("6. Intellectual Property & Liability"),
      body: t(
        "All logos, trademarks, graphics, text, and software on this storefront belong to {brand} or their respective licensors.",
      ).replace("{brand}", brandName),
      bullets: [
        t("You may not scrape, copy, reproduce, or commercially exploit site content without written permission."),
        t("To the fullest extent permitted by law, {brand} is not liable for indirect, incidental, or consequential damages arising from your use of the site or products.").replace(
          "{brand}",
          brandName,
        ),
      ],
    },
  ];

  return (
    <div
      style={pageStyle}
      className="min-h-screen transition-colors duration-300"
    >
      {/* Header Banner */}
      <section
        className="relative overflow-hidden border-b py-12 sm:py-16"
        style={{
          background: isDark
            ? "linear-gradient(135deg, rgba(223, 132, 35, 0.16) 0%, rgba(79, 70, 229, 0.14) 55%, rgba(18, 19, 24, 0.96) 100%)"
            : "linear-gradient(135deg, rgba(223, 132, 35, 0.14) 0%, rgba(124, 58, 237, 0.10) 55%, rgba(255, 255, 255, 0.96) 100%)",
          borderColor: isDark
            ? "rgba(255,255,255,0.10)"
            : "rgba(15,23,42,0.10)",
        }}
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-sm"
          >
            <Link
              href="/"
              className="flex items-center gap-1 text-slate-600 transition-colors hover:text-[var(--storefront-accent)] dark:text-slate-400"
            >
              <Home className="h-4 w-4" />
              <span>{t("Home")}</span>
            </Link>
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-600" />
            <span className="font-semibold text-[var(--storefront-accent)]">
              {t("Terms & Conditions")}
            </span>
          </nav>

          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <FileText className="h-3.5 w-3.5" />
              <span>{brandName}</span>
            </div>
            <h1
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl"
            >
              {t("Terms & Conditions")}
            </h1>
            <p
              style={{ color: isDark ? "#cbd5e1" : "#475569" }}
              className="mt-4 text-base leading-relaxed sm:text-lg"
            >
              {t(
                "These Terms & Conditions govern your access to and purchases from {brand}. Please read them carefully before placing an order.",
              ).replace("{brand}", brandName)}
            </p>
            <p
              style={{ color: isDark ? "#94a3b8" : "#64748b" }}
              className="mt-3 text-xs sm:text-sm"
            >
              {t("Last updated: December 2026")}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <section
              key={section.title}
              style={cardStyle}
              className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--storefront-accent)]/15 text-[var(--storefront-accent)]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2
                    style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    className="text-xl font-bold sm:text-2xl"
                  >
                    {section.title}
                  </h2>
                  <p
                    style={{ color: isDark ? "#cbd5e1" : "#475569" }}
                    className="mt-3 text-sm leading-relaxed sm:text-base"
                  >
                    {section.body}
                  </p>
                  {section.bullets.length > 0 && (
                    <ul
                      style={{ color: isDark ? "#cbd5e1" : "#334155" }}
                      className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed sm:text-base"
                    >
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        {/* Contact & Related Policies */}
        <section
          style={cardStyle}
          className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <h2
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                className="text-xl font-bold"
              >
                {t("Questions About These Terms?")}
              </h2>
              <p
                style={{ color: isDark ? "#94a3b8" : "#475569" }}
                className="max-w-xl text-sm leading-relaxed"
              >
                {t(
                  "Contact our team if you have questions regarding your order, digital items, or storefront policies.",
                )}
              </p>
              <div className="flex flex-col gap-2 pt-2 text-sm">
                <Link
                  href={`mailto:${supportEmail}`}
                  className="inline-flex items-center gap-2 font-medium text-[var(--storefront-accent)] hover:underline"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>{supportEmail}</span>
                </Link>
                <span
                  style={{ color: isDark ? "#94a3b8" : "#475569" }}
                  className="inline-flex items-start gap-2 text-xs sm:text-sm"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--storefront-accent)]" />
                  <span>{supportAddress}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/return-policy"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--storefront-accent)] hover:text-[var(--storefront-accent)] dark:border-white/15"
              >
                {t("Return Policy")}
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl bg-[var(--storefront-accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                {t("Contact Us")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default TermsAndConditionsPage;