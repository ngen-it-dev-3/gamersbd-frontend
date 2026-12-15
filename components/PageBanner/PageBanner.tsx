// components/PageBanner.tsx
"use client";

import React, { useState, useEffect } from "react";
import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface PageBannerProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}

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

const PageBanner = ({
  title,
  subtitle,
  breadcrumbs = [],
}: PageBannerProps) => {
  const isDark = useResolvedDarkMode();

  const sectionStyle: React.CSSProperties = {
    background: isDark
      ? "linear-gradient(135deg, rgba(223, 132, 35, 0.16) 0%, rgba(219, 39, 119, 0.14) 55%, rgba(18, 19, 24, 0.96) 100%)"
      : "linear-gradient(135deg, rgba(223, 132, 35, 0.16) 0%, rgba(236, 72, 153, 0.12) 55%, rgba(255, 255, 255, 0.96) 100%)",
    borderBottomColor: isDark
      ? "rgba(255, 255, 255, 0.10)"
      : "rgba(15, 23, 42, 0.10)",
  };

  return (
    <section
      style={sectionStyle}
      className="relative overflow-hidden border-b py-14 sm:py-16 transition-colors duration-300"
    >
      {/* Background Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/images/pattern.jpg')] bg-cover bg-center opacity-[0.04] dark:opacity-[0.06]"
      />

      {/* Decorative Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#df8423]/25 blur-3xl dark:bg-[#df8423]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-pink-600/25 blur-3xl dark:bg-pink-600/20"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1
            style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl"
          >
            {title}
          </h1>

          {subtitle && (
            <p
              style={{ color: isDark ? "#cbd5e1" : "#475569" }}
              className="mx-auto mb-5 max-w-2xl text-sm sm:text-base"
            >
              {subtitle}
            </p>
          )}

          {breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm"
            >
              <Link
                href="/"
                className="flex items-center gap-1 text-slate-600 transition-colors hover:text-[#c96f12] dark:text-slate-300 dark:hover:text-[#f59e0b]"
              >
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Link>

              {breadcrumbs.map((item, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${item.href}-${item.label}-${index}`}>
                    <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                    {isLast ? (
                      <span className="font-semibold text-[#c96f12] dark:text-[#f59e0b]">
                        {item.label}
                      </span>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-slate-600 transition-colors hover:text-[#c96f12] dark:text-slate-300 dark:hover:text-[#f59e0b]"
                      >
                        {item.label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
};

export default PageBanner;