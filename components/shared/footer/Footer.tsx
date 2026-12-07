"use client";

import React, { useState } from "react";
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
} from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import { API_ROOT_URL } from "@/services/apiBase";

const Footer = () => {
  const theme = getStorefrontTheme(usePathname());
  const routeThemed = theme.route !== "/";
  const routeStyle = {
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
      { label: "FAQs", href: "/faq" },
    ],
    services: [
      { label: "My Account", href: "/dashboard" },
      { label: "Login/Register", href: "/auth" },
      { label: "My Orders", href: "/dashboard/orders" },
      { label: "Order Tracking", href: "/track-order" },
      { label: "Support", href: "/contact" },
    ],
  };

  const socialLinks = [
    {
      icon: Facebook,
      href: "https://facebook.com/gamersbd",
      label: "Facebook",
    },
    { icon: Youtube, href: "https://youtube.com/gamersbd", label: "Youtube" },
    { icon: Mail, href: "mailto:gamersbd.world@gmail.com", label: "Email" },
    {
      icon: InstagramIcon,
      href: "https://instagram.com/gamersbd",
      label: "Instagram",
    },
  ];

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
        className="bg-[#1f1f1f] dark:bg-white transition-colors duration-300"
        style={routeStyle}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Footer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 py-16">
            {/* Column 1: Logo & Contact */}
            <div className="space-y-6">
              <Link href="/" className="inline-block">
                {routeThemed ? (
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
                      src="/images/logo-white.png"
                      alt="GamersBD"
                      width={160}
                      height={45}
                      className="block h-auto w-auto object-contain dark:hidden"
                    />
                    <Image
                      src="/images/logo-black.png"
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
                  className="flex items-start gap-3 text-gray-400 dark:text-gray-600"
                  style={routeThemed ? { color: theme.footerMuted } : undefined}
                >
                  <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0 text-[var(--storefront-accent)]" />
                  <p className="text-sm">
                    11C, Haque Chamber, 89/2, Panthapath, Dhaka-1215
                  </p>
                </div>

                <div
                  className="flex items-center gap-3 text-gray-400 dark:text-gray-600"
                  style={routeThemed ? { color: theme.footerMuted } : undefined}
                >
                  <Mail className="w-5 h-5 flex-shrink-0 text-[var(--storefront-accent)]" />
                  <a
                    href="mailto:gamersbd.world@gmail.com"
                    className="text-sm hover:text-[var(--storefront-accent)] transition-colors"
                  >
                    gamersbd.world@gmail.com
                  </a>
                </div>

                <div
                  className="flex items-center gap-3 text-gray-400 dark:text-gray-600"
                  style={routeThemed ? { color: theme.footerMuted } : undefined}
                >
                  <Phone className="w-5 h-5 flex-shrink-0 text-[var(--storefront-accent)]" />
                  <div className="flex flex-wrap gap-2 text-sm">
                    <a
                      href="tel:+880291100348"
                      className="hover:text-[var(--storefront-accent)] transition-colors"
                    >
                      +88 02 91100348
                    </a>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex gap-3 pt-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-gray-800 dark:bg-gray-200 rounded-lg flex items-center justify-center hover:bg-[var(--storefront-accent)] dark:hover:bg-[var(--storefront-accent)] transition-colors group"
                    aria-label={social.label}
                  >
                    <social.icon className="w-4 h-4 text-gray-400 dark:text-gray-600 group-hover:text-white transition-colors" />
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Information */}
            <div>
              <h3
                className="text-white dark:text-black text-lg font-semibold uppercase tracking-wider mb-4 pb-3 border-b border-gray-800 dark:border-gray-300 relative after:content-[''] after:absolute after:bottom-[-1px] after:left-0 after:w-12 after:h-0.5 after:bg-[var(--storefront-accent)]"
                style={routeThemed ? { color: theme.footerText, borderColor: theme.footerBorder } : undefined}
              >
                Information
              </h3>
              <ul className="space-y-3">
                {footerLinks.information.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 dark:text-gray-600 hover:text-[var(--storefront-accent)] transition-colors inline-flex items-center gap-2 group"
                      style={routeThemed ? { color: theme.footerMuted } : undefined}
                    >
                      <ChevronRight className="w-3 h-3 text-[var(--storefront-accent)] opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Services */}
            <div>
              <h3
                className="text-white dark:text-black text-lg font-semibold uppercase tracking-wider mb-4 pb-3 border-b border-gray-800 dark:border-gray-300 relative after:content-[''] after:absolute after:bottom-[-1px] after:left-0 after:w-12 after:h-0.5 after:bg-[var(--storefront-accent)]"
                style={routeThemed ? { color: theme.footerText, borderColor: theme.footerBorder } : undefined}
              >
                Services
              </h3>
              <ul className="space-y-3">
                {footerLinks.services.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 dark:text-gray-600 hover:text-[var(--storefront-accent)] transition-colors inline-flex items-center gap-2 group"
                      style={routeThemed ? { color: theme.footerMuted } : undefined}
                    >
                      <ChevronRight className="w-3 h-3 text-[var(--storefront-accent)] opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Newsletter */}
            <div className="space-y-4">
              <h3
                className="text-white dark:text-black text-lg font-semibold uppercase tracking-wider mb-4 pb-3 border-b border-gray-800 dark:border-gray-300 relative after:content-[''] after:absolute after:bottom-[-1px] after:left-0 after:w-12 after:h-0.5 after:bg-[var(--storefront-accent)]"
                style={routeThemed ? { color: theme.footerText, borderColor: theme.footerBorder } : undefined}
              >
                Newsletter
              </h3>

              <p               className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed"
              style={routeThemed ? { color: theme.footerMuted } : undefined}>
                Subscribe to get updates on new games, exclusive offers, and
                more!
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
                    placeholder="Your email address"
                    className="w-full px-4 py-3 bg-gray-800 dark:bg-gray-200 text-white dark:text-black rounded-lg border border-gray-700 dark:border-gray-300 focus:border-[var(--storefront-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--storefront-accent)] transition-colors text-sm placeholder:text-gray-500 dark:placeholder:text-gray-500"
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
                  className="w-full px-4 py-3 text-white font-medium rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 text-sm group cursor-pointer"
                  style={{
                    backgroundColor:
                      theme.route === "/fitness" ? "#4f641d" : theme.accentStrong,
                  }}
                >
                  {isSubmitting ? "Subscribing..." : subscribed ? "Subscribed" : "Subscribe"}
                  <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </form>

              {subscribeError ? (
                <p className="text-xs text-red-400 font-medium">{subscribeError}</p>
              ) : subscribed ? (
                <p className="text-xs text-emerald-400 dark:text-emerald-600 font-medium">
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
        className="bg-[#1a1a1a] dark:bg-white border-t border-gray-800 dark:border-gray-200 transition-colors duration-300"
        style={routeStyle}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p
              className="text-sm text-gray-400 dark:text-gray-600 order-2 md:order-1"
              style={routeThemed ? { color: theme.footerMuted } : undefined}
            >
              Copyright © {new Date().getFullYear()}{" "}
              <Link
                href="/"
                className="text-white dark:text-black font-medium hover:text-[var(--storefront-accent)] transition-colors"
                style={routeThemed ? { color: theme.footerText } : undefined}
              >
                Gamers BD
              </Link>
              . All rights reserved.
            </p>

            <div className="flex items-center gap-2 order-1 md:order-2">
              <span className="text-xs text-gray-500 dark:text-gray-500 mr-2">
                We Accept:
              </span>
              <Image
                src="/images/payments.png"
                alt="Payment methods"
                width={280}
                height={30}
                className="w-auto h-6 object-contain opacity-90 hover:opacity-100 transition-opacity"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Footer;