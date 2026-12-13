"use client";

import React, { useState } from "react";
import { useTheme as useNextTheme } from "next-themes";
import {
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  Send,
} from "lucide-react";
import {
  FaFacebookF as Facebook,
  FaYoutube as Youtube,
  FaInstagram as InstagramIcon,
  FaDiscord,
  FaLinkedinIn,
  FaTwitter,
  FaTwitch,
} from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import { API_ROOT_URL } from "@/services/apiBase";
import { useLanguage } from "../../../app/contexts/languageContext";
import { usePublicSiteSettings } from "@/app/contexts/usePublicSiteSettings";
import type { IconType } from "react-icons";

const Footer = () => {
  const { t } = useLanguage();
  const { settings } = usePublicSiteSettings();
  const pathname = usePathname();
  const theme = getStorefrontTheme(pathname);
  const routeThemed = theme.route !== "/";
  const { resolvedTheme } = useNextTheme();

  const isDark = resolvedTheme === "dark";
  const useWhiteLogo = routeThemed ? theme.headerLogo === "light" : isDark;
  const configuredLogo = useWhiteLogo
    ? settings?.siteLogoWhite || settings?.siteLogo
    : settings?.siteLogoDark || settings?.siteLogo;

  const routeStyle: React.CSSProperties = {
    ["--storefront-accent" as string]: theme.accent,
    ...(routeThemed
      ? {
        backgroundColor: theme.footerSurface,
        color: theme.footerText,
        borderColor: theme.footerBorder,
      }
      : {}),
  };

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");

  const footerLinks = {
    information: [
      { label: "Special Offers", href: "/shop" },
      { label: "New Products", href: "/shop" },
      { label: "Blogs", href: "/news" },
      { label: "About Us", href: "/about" },
      { label: "Contact Information", href: "/info/contact" },
      { label: "FAQs", href: "/faq" },
      { label: "Buying Guides", href: "/info/buying-guides" },
      { label: "Shipping Information", href: "/info/shipping" },
      { label: "Return Policy", href: "/info/returns" },
      { label: "Privacy Policy", href: "/info/privacy" },
      { label: "Terms & Conditions", href: "/info/terms" },
    ],
    services: [
      { label: "My Account", href: "/dashboard" },
      { label: "Notification Settings", href: "/account/notifications" },
      { label: "Login/Register", href: "/auth" },
      { label: "My Orders", href: "/dashboard/orders" },
      { label: "Order Tracking", href: "/track-order" },
      { label: "Support", href: "/info/support" },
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
      { icon: FaTwitch, label: "Twitch", value: settings?.socialLinks?.twitch || "" },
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

  const contactEmail = settings?.contactEmail?.trim() || "";
  const contactAddress =
    settings?.contactAddress?.trim() ||
    "Mahfuza Tower (5th Floor), 36 - 37, Probal Housing, Ring Road, Adabor, Mohammadpur, Dhaka 1207";
  const contactPhone = settings?.contactPhone?.trim() || "";
  const telephoneHref =
    /^\+?[0-9]{7,15}$/.test(contactPhone.replace(/[\s()-]/g, "")) &&
      !/x/i.test(contactPhone)
      ? `tel:${contactPhone.replace(/[\s()-]/g, "")}`
      : undefined;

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

  return (
    <>
      <footer
        className="border-t border-gray-200 bg-white text-gray-900 transition-colors duration-300 dark:border-gray-800 dark:bg-[#1f1f1f] dark:text-gray-100"
        style={routeStyle}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Main Footer Grid */}
          <div className="grid grid-cols-1 gap-8 py-16 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
            {/* Column 1: Logo & Contact */}
            <div className="space-y-6">
              <Link href="/" className="inline-block">
                {configuredLogo ? (
                  <img
                    src={configuredLogo}
                    alt={settings?.siteName || "GamersBD"}
                    width={160}
                    height={45}
                    className="h-auto max-h-12 w-auto max-w-[160px] object-contain"
                  />
                ) : routeThemed ? (
                  <Image
                    src={
                      theme.headerLogo === "light"
                        ? "/images/logo-white.png"
                        : "/images/logo-black.png"
                    }
                    alt="GamersBD"
                    width={160}
                    height={45}
                    className="h-auto w-auto object-contain"
                  />
                ) : (
                  <>
                    <Image
                      src="/images/logo-black.png"
                      alt="GamersBD"
                      width={160}
                      height={45}
                      className="block h-auto w-auto object-contain dark:hidden"
                    />
                    <Image
                      src="/images/logo-white.png"
                      alt="GamersBD"
                      width={160}
                      height={45}
                      className="hidden h-auto w-auto object-contain dark:block"
                    />
                  </>
                )}
              </Link>

              <div className="space-y-4">
                <div
                  className="flex items-start gap-3 text-gray-600 dark:text-gray-400"
                  style={routeThemed ? { color: theme.footerMuted } : undefined}
                >
                  <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-[var(--storefront-accent)]" />
                  <p className="text-sm">{contactAddress}</p>
                </div>

                {contactEmail && (
                  <div
                    className="flex items-center gap-3 text-gray-600 dark:text-gray-400"
                    style={routeThemed ? { color: theme.footerMuted } : undefined}
                  >
                    <Mail className="h-5 w-5 flex-shrink-0 text-[var(--storefront-accent)]" />
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-sm transition-colors hover:text-[var(--storefront-accent)]"
                    >
                      {contactEmail}
                    </a>
                  </div>
                )}

                {contactPhone && (
                  <div
                    className="flex items-center gap-3 text-gray-600 dark:text-gray-400"
                    style={routeThemed ? { color: theme.footerMuted } : undefined}
                  >
                    <Phone className="h-5 w-5 flex-shrink-0 text-[var(--storefront-accent)]" />
                    {telephoneHref ? (
                      <a
                        href={telephoneHref}
                        className="text-sm transition-colors hover:text-[var(--storefront-accent)]"
                      >
                        {contactPhone}
                      </a>
                    ) : (
                      <span className="text-sm">{contactPhone}</span>
                    )}
                  </div>
                )}
              </div>

              {/* Social Links */}
              <div className="flex gap-3 pt-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 transition-colors hover:bg-[var(--storefront-accent)] dark:bg-gray-800 dark:hover:bg-[var(--storefront-accent)]"
                    aria-label={social.label}
                  >
                    <social.icon className="h-4 w-4 text-gray-600 transition-colors group-hover:text-white dark:text-gray-400" />
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Information */}
            <div>
              <h3
                className="relative mb-4 border-b border-gray-200 pb-3 text-lg font-semibold uppercase tracking-wider text-[#111827] after:absolute after:bottom-[-1px] after:left-0 after:h-0.5 after:w-12 after:bg-[var(--storefront-accent)] after:content-[''] dark:border-gray-800 dark:text-[#ffffff]"
                style={{
                  color: routeThemed ? theme.footerText : isDark ? "#ffffff" : "#111827",
                  borderColor: routeThemed ? theme.footerBorder : undefined,
                }}
              >
                {t("Information")}
              </h3>
              <ul className="space-y-3">
                {footerLinks.information.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-[var(--storefront-accent)] dark:text-gray-400"
                      style={routeThemed ? { color: theme.footerMuted } : undefined}
                    >
                      <ChevronRight className="-ml-1 h-3 w-3 text-[var(--storefront-accent)] opacity-0 transition-all group-hover:ml-0 group-hover:opacity-100" />
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Services */}
            <div>
              <h3
                className="relative mb-4 border-b border-gray-200 pb-3 text-lg font-semibold uppercase tracking-wider text-[#111827] after:absolute after:bottom-[-1px] after:left-0 after:h-0.5 after:w-12 after:bg-[var(--storefront-accent)] after:content-[''] dark:border-gray-800 dark:text-[#ffffff]"
                style={
                  routeThemed
                    ? { color: theme.footerText, borderColor: theme.footerBorder }
                    : undefined
                }
              >
                {t("Services")}
              </h3>
              <ul className="space-y-3">
                {footerLinks.services.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-[var(--storefront-accent)] dark:text-gray-400"
                      style={routeThemed ? { color: theme.footerMuted } : undefined}
                    >
                      <ChevronRight className="-ml-1 h-3 w-3 text-[var(--storefront-accent)] opacity-0 transition-all group-hover:ml-0 group-hover:opacity-100" />
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Newsletter */}
            <div className="space-y-4">
              <h3
                className="relative mb-4 border-b border-gray-200 pb-3 text-lg font-semibold uppercase tracking-wider text-[#111827] after:absolute after:bottom-[-1px] after:left-0 after:h-0.5 after:w-12 after:bg-[var(--storefront-accent)] after:content-[''] dark:border-gray-800 dark:text-[#ffffff]"
                style={
                  routeThemed
                    ? { color: theme.footerText, borderColor: theme.footerBorder }
                    : undefined
                }
              >
                {t("Newsletter")}
              </h3>

              <p
                className="text-sm leading-relaxed text-gray-600 dark:text-gray-400"
                style={routeThemed ? { color: theme.footerMuted } : undefined}
              >
                {t("Subscribe to get updates on new games, exclusive offers, and more!")}
              </p>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subscribed) setSubscribed(false);
                      if (subscribeError) setSubscribeError("");
                    }}
                    placeholder={t("Your email address")}
                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900 transition-colors placeholder:text-gray-400 focus:border-[var(--storefront-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--storefront-accent)] dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                    style={
                      routeThemed
                        ? {
                          backgroundColor:
                            theme.route === "/kids-zone"
                              ? "#fff"
                              : theme.headerSurface,
                          color: theme.footerText,
                          borderColor: theme.footerBorder,
                        }
                        : undefined
                    }
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    backgroundColor:
                      theme.route === "/fitness" ? "#4f641d" : theme.accentStrong,
                  }}
                >
                  {isSubmitting
                    ? t("Subscribing...")
                    : subscribed
                      ? t("Subscribed")
                      : t("Subscribe")}
                  <Send className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </form>

              {subscribeError ? (
                <p className="text-xs font-medium text-rose-600 dark:text-red-400">
                  {subscribeError}
                </p>
              ) : subscribed ? (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Thanks for subscribing to GamersBD updates!
                </p>
              ) : (
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  *No spam, unsubscribe anytime.
                </p>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Bottom Bar */}
      <div
        className="border-t border-gray-200 bg-gray-50 transition-colors duration-300 dark:border-gray-800 dark:bg-[#1a1a1a]"
        style={routeStyle}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 py-6 md:flex-row">
            <p
              className="order-2 text-sm text-gray-600 dark:text-gray-400 md:order-1"
              style={routeThemed ? { color: theme.footerMuted } : undefined}
            >
              Copyright © {new Date().getFullYear()}{" "}
              <Link
                href="/"
                className="font-medium text-gray-900 transition-colors hover:text-[var(--storefront-accent)] dark:text-white"
                style={routeThemed ? { color: theme.footerText } : undefined}
              >
                Gamers BD
              </Link>
              . All rights reserved.
            </p>

            <div className="order-1 flex items-center gap-2 md:order-2">
              <span className="mr-2 text-xs text-gray-500 dark:text-gray-500">
                We Accept:
              </span>
              <Image
                src="/images/payments.png"
                alt="Payment methods"
                width={280}
                height={30}
                className="h-6 w-auto object-contain opacity-90 transition-opacity hover:opacity-100"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Footer;