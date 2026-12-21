"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { categoryOffers } from "@/config/categoryOffers";
import {
  getCategoryLandingTheme,
  getStorefrontTheme,
} from "@/config/storefrontThemes";
import { getCategoryLandingPage } from "@/services/categoryLandingService";
import { StorefrontThemeContext } from "./storefrontThemeContext";

export function StorefrontThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const routeTheme = getStorefrontTheme(pathname);
  const category = categoryOffers.find(
    (item) => pathname === item.route || pathname.startsWith(`${item.route}/`),
  );
  const [loadedTheme, setLoadedTheme] = useState(routeTheme);
  const theme =
    loadedTheme.route === routeTheme.route ? loadedTheme : routeTheme;

  useEffect(() => {
    if (!category) {
      setLoadedTheme(routeTheme);
      return;
    }

    const controller = new AbortController();
    void getCategoryLandingPage(category.variant, controller.signal, 1, 1)
      .then((landingData) => {
        setLoadedTheme(
          getCategoryLandingTheme(category.route, landingData.themeColor),
        );
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error("Failed to load category storefront theme:", error);
      });

    return () => controller.abort();
  }, [category, routeTheme]);

  return (
    <StorefrontThemeContext.Provider value={theme}>
      {children}
    </StorefrontThemeContext.Provider>
  );
}
