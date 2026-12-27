"use client";

import React, { useState, useEffect } from "react";
import { useTheme as useNextTheme } from "next-themes";
import {
  ChevronRight,
} from "lucide-react";
import {
  FaFacebookF as Facebook,
  FaYoutube as Youtube,
  FaInstagram as InstagramIcon,
  FaDiscord,
  FaLinkedinIn,
  FaTwitter,
} from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { getStorefrontModePalette } from "@/config/storefrontThemes";
import { useStorefrontTheme } from "../storefrontThemeContext";
import { API_ROOT_URL } from "@/services/apiBase";
import { useLanguage } from "../../../app/contexts/languageContext";
import { usePublicSiteSettings } from "@/app/contexts/usePublicSiteSettings";
import type { IconType } from "react-icons";

const FALLBACK_LIGHT_LOGO = "/images/logo-black.png";
const FALLBACK_DARK_LOGO = "/images/logo-white.png";

const Footer = () => {
  const { t } = useLanguage();
  const { settings } = usePublicSiteSettings();
  const theme = useStorefrontTheme();
  const routeThemed = theme.route !== "/";
  const { resolvedTheme } = useNextTheme();

  const [themeMounted, setThemeMounted] = useState(false);
  const isDark = themeMounted && resolvedTheme === "dark";
  const modePalette = getStorefrontModePalette(theme, isDark);
  const useWhiteLogo = isDark;
  const fallbackBrandImage = useWhiteLogo
    ? FALLBACK_DARK_LOGO
    : FALLBACK_LIGHT_LOGO;
  const configuredLogo = useWhiteLogo
    ? settings?.siteLogoWhite || settings?.siteLogo
    : settings?.siteLogoDark || settings?.siteLogo;

  const [logoError, setLogoError] = useState(false);
  const [logoFallbackFailed, setLogoFallbackFailed] = useState(false);
  const [paymentImgError, setPaymentImgError] = useState(false);

  useEffect(() => {
    setLogoError(false);
    setLogoFallbackFailed(false);
  }, [configuredLogo, useWhiteLogo, routeThemed]);

  useEffect(() => {
    setThemeMounted(true);
  }, []);

  const routeStyle: React.CSSProperties = {
    ["--storefront-accent" as string]: modePalette.accentText,
    ...(routeThemed
      ? {
        backgroundColor: modePalette.footerSurface,
        borderColor: modePalette.footerBorder,
      }
      : {}),
  };

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");

  const footerColumns = {
    service: [
      { label: "Products", href: "/shop" },
      { label: "Special Offers", href: "/shop?offers=1" },
      { label: "Blogs", href: "/news" },
    ],
    information: [
      { label: "My Account", href: "/dashboard" },
      { label: "Track Order", href: "/track-order" },
      { label: "Sign Up", href: "/auth" },
      { label: "Contact Us", href: "/contact" },
    ],
    help: [
      { label: "FAQs", href: "/faq" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Support", href: "/info/support" },
      { label: "Return Policy", href: "/info/returns" },
    ],
  };

  const configuredSocialLinks: Array<{
    icon: IconType;
    label: string;
    value: string;
  }> = [
      { icon: Facebook, label: "Facebook", value: settings?.socialLinks?.facebook || "" },
      { icon: FaTwitter, label: "Twitter", value: settings?.socialLinks?.twitter || "" },
      { icon: InstagramIcon, label: "Instagram", value: settings?.socialLinks?.instagram || "" },
      { icon: Youtube, label: "YouTube", value: settings?.socialLinks?.youtube || "" },
      { icon: FaLinkedinIn, label: "LinkedIn", value: settings?.socialLinks?.linkedin || "" },
      { icon: FaDiscord, label: "Discord", value: settings?.socialLinks?.discord || "" },
    ];

  const socialLinks = configuredSocialLinks.flatMap((social) => {
    const value = social.value.trim();
    if (!value) return [];
    const href = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
      const parsed = new URL(href);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return [];
      return [{ icon: social.icon, href: parsed.href, label: social.label }];
    } catch {
      return [];
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubmitting(true);
    setSubscribeError("");
    try {
      const response = await fetch(`${API_ROOT_URL}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Subscription failed");
      }
      setSubscribed(true);
      setEmail("");
    } catch (error) {
      console.error("Newsletter subscription failed:", error);
      setSubscribeError("Unable to subscribe right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLogo = () => {
    const brandName = settings?.siteName || "GamersBD";

    if (configuredLogo && !logoFallbackFailed) {
      const logoSrc = logoError ? fallbackBrandImage : configuredLogo;
      return (
        <img
          src={logoSrc}
          alt={brandName}
          width={200}
          height={60}
          onError={() => {
            if (!logoError && configuredLogo !== fallbackBrandImage) {
              setLogoError(true);
            } else {
              setLogoFallbackFailed(true);
            }
          }}
          className="h-auto max-h-30 w-auto max-w-[200px] object-contain"
        />
      );
    }

    if (routeThemed) {
      return (
        <Image
          src={
            theme.headerLogo === "light"
              ? FALLBACK_DARK_LOGO
              : FALLBACK_LIGHT_LOGO
          }
          alt={brandName}
          width={200}
          height={60}
          className="h-auto w-auto object-contain"
        />
      );
    }

    return (
      <>
        <Image
          src={FALLBACK_LIGHT_LOGO}
          alt={brandName}
          width={160}
          height={45}
          className="block h-auto w-auto object-contain dark:hidden"
        />
        <Image
          src={FALLBACK_DARK_LOGO}
          alt={brandName}
          width={160}
          height={45}
          className="hidden h-auto w-auto object-contain dark:block"
        />
      </>
    );
  };

  return (
    <div className="">
      <style jsx>{`
        @keyframes footerGridDrift {
          0% {
            background-position: 0px 0px, 0px 0px;
          }
          100% {
            background-position: 96px 96px, 96px 96px;
          }
        }

        @keyframes footerAuroraPulse {
          0%,
          100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(18px, -12px, 0) scale(1.06);
          }
        }

        .footer-colorful-grid {
          background-image:
            linear-gradient(to right, rgba(249, 115, 22, 0.14) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(168, 85, 247, 0.14) 1px, transparent 1px),
            radial-gradient(circle at 1px 1px, rgba(6, 182, 212, 0.34) 1.5px, transparent 0);
          background-size: 48px 48px, 48px 48px, 48px 48px;
          animation: footerGridDrift 28s linear infinite;
        }

        :global(.dark) .footer-colorful-grid {
          background-image:
            linear-gradient(to right, rgba(251, 146, 60, 0.16) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(192, 132, 252, 0.16) 1px, transparent 1px),
            radial-gradient(circle at 1px 1px, rgba(34, 211, 238, 0.38) 1.5px, transparent 0);
          background-size: 48px 48px, 48px 48px, 48px 48px;
        }

        .footer-aurora-orb {
          animation: footerAuroraPulse 14s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .footer-colorful-grid,
          .footer-aurora-orb {
            animation: none;
          }
        }
      `}</style>

      <footer
        className={`relative overflow-hidden border-t transition-colors duration-300 ${
          routeThemed
            ? "text-black dark:text-white"
            : "border-slate-200/90 bg-white text-slate-900 dark:border-white/10 dark:bg-[#17171b] dark:text-slate-100"
        }`}
        style={routeStyle}
      >
        {/* Background pattern & ambient glow */}
        {!routeThemed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="footer-colorful-grid absolute inset-0 opacity-75 dark:opacity-70" />
            <div className="footer-aurora-orb absolute -top-24 -left-24 h-80 w-80 rounded-full bg-gradient-to-br from-orange-400/20 via-amber-300/15 to-pink-400/15 blur-3xl dark:from-orange-500/20 dark:via-fuchsia-500/15 dark:to-purple-600/20" />
            <div
              className="footer-aurora-orb absolute top-1/3 right-[-6rem] h-96 w-96 rounded-full bg-gradient-to-br from-sky-400/18 via-indigo-400/14 to-purple-400/18 blur-3xl dark:from-cyan-500/15 dark:via-indigo-500/15 dark:to-purple-600/20"
              style={{ animationDelay: "-5s" }}
            />
            <div
              className="footer-aurora-orb absolute -bottom-28 left-1/3 h-80 w-80 rounded-full bg-gradient-to-tr from-emerald-400/16 via-teal-300/12 to-orange-300/15 blur-3xl dark:from-emerald-500/12 dark:via-purple-500/15 dark:to-orange-500/15"
              style={{ animationDelay: "-9s" }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/30 to-white/75 dark:from-[#17171b]/65 dark:via-[#17171b]/40 dark:to-[#17171b]/80" />
          </div>
        )}

        <div
          aria-hidden="true"
          className={`relative z-10 h-[2px] w-full ${
            routeThemed ? "" : "bg-gradient-to-r from-orange-500 via-fuchsia-500 to-cyan-400 opacity-80"
          }`}
          style={routeThemed ? { backgroundColor: theme.accent } : undefined}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* 4-Column Main Footer Grid */}
          <div className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {/* Column 1: Service */}
            <div>
              <h3
                className={`mb-4 inline-flex flex-col text-xs font-extrabold uppercase tracking-[0.12em] ${
                  routeThemed ? "text-current" : "text-slate-900 dark:text-white"
                }`}
              >
                <span>{t("Service")}</span>
                <span className="mt-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-[var(--storefront-accent)] to-orange-400" />
              </h3>

              <ul className="space-y-2.5">
                {footerColumns.service.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className={`group inline-flex items-center gap-1.5 py-0.5 text-sm transition-all duration-200 hover:translate-x-1 ${
                        routeThemed
                          ? "text-current"
                          : "text-slate-600 hover:text-[var(--storefront-accent)] dark:text-slate-300/90"
                      }`}
                    >
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--storefront-accent)] opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                      <span>{t(link.label)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Information */}
            <div>
              <h3
                className={`mb-4 inline-flex flex-col text-xs font-extrabold uppercase tracking-[0.12em] ${
                  routeThemed ? "text-current" : "text-slate-900 dark:text-white"
                }`}
              >
                <span>{t("Information")}</span>
                <span className="mt-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-[var(--storefront-accent)] to-fuchsia-500" />
              </h3>

              <ul className="space-y-2.5">
                {footerColumns.information.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className={`group inline-flex items-center gap-1.5 py-0.5 text-sm transition-all duration-200 hover:translate-x-1 ${
                        routeThemed
                          ? "text-current"
                          : "text-slate-600 hover:text-[var(--storefront-accent)] dark:text-slate-300/90"
                      }`}
                    >
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--storefront-accent)] opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                      <span>{t(link.label)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Help */}
            <div>
              <h3
                className={`mb-4 inline-flex flex-col text-xs font-extrabold uppercase tracking-[0.12em] ${
                  routeThemed ? "text-current" : "text-slate-900 dark:text-white"
                }`}
              >
                <span>{t("Help")}</span>
                <span className="mt-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-[var(--storefront-accent)] to-cyan-400" />
              </h3>

              <ul className="space-y-2.5">
                {footerColumns.help.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className={`group inline-flex items-center gap-1.5 py-0.5 text-sm transition-all duration-200 hover:translate-x-1 ${
                        routeThemed
                          ? "text-current"
                          : "text-slate-600 hover:text-[var(--storefront-accent)] dark:text-slate-300/90"
                      }`}
                    >
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--storefront-accent)] opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                      <span>{t(link.label)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Newsletter + Logo + Social */}
            <div className="space-y-4">


              {/* Logo & Social below Newsletter */}
              <div className="space-y-3 pt-1">
                <Link
                  href="/"
                  className="inline-flex items-center transition-transform duration-200 hover:scale-[1.01]"
                >
                  {renderLogo()}
                </Link>
                <p
                  className={`whitespace-pre-line text-sm ${
                    routeThemed ? "text-current" : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {settings?.footerAboutText?.trim() ||
                    "Gamers BD is your ultimate destination for gaming enthusiasts, offering a wide range of products, special offers, and engaging content to enhance your gaming experience."}
                </p>

                {socialLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {socialLinks.map((social) => (
                      <Link
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white/85 text-slate-600 shadow-2xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--storefront-accent)] hover:bg-[var(--storefront-accent)] hover:text-white hover:shadow-sm dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
                        aria-label={social.label}
                      >
                        <social.icon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            className="flex flex-col items-center justify-between gap-4 border-t border-slate-200/90 py-5 dark:border-white/10 md:flex-row"
            style={routeThemed ? { borderColor: modePalette.footerBorder } : undefined}
          >
            <p
              className={`order-2 text-center text-xs sm:text-sm md:order-1 md:text-left ${
                routeThemed ? "text-current" : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {settings?.footerCopyright?.trim() || (
                <>
                  Copyright © {new Date().getFullYear()}{" "}
                  <Link
                    href="/"
                    className={`font-semibold ${
                      routeThemed
                        ? "text-current"
                        : "text-slate-900 transition-colors hover:text-[var(--storefront-accent)] dark:text-white"
                    }`}
                  >
                    Gamers BD
                  </Link>
                  . All rights reserved.
                </>
              )}
            </p>

            {!paymentImgError && (
              <div className="order-1 flex flex-wrap items-center justify-center gap-2.5 md:order-2">
                <span
                  className={`text-xs font-medium ${
                    routeThemed ? "text-current" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  We Accept:
                </span>
                <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 shadow-2xs dark:border-white/10 dark:bg-white/95">
                  <Image
                    src="/images/payments.png"
                    alt="Payment methods"
                    width={280}
                    height={30}
                    onError={() => setPaymentImgError(true)}
                    className="h-5 w-auto object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Footer;