"use client";

import { createContext, useContext } from "react";
import type { StorefrontTheme } from "@/config/storefrontThemes";

export const StorefrontThemeContext = createContext<StorefrontTheme | null>(
  null,
);

export function useStorefrontTheme() {
  const theme = useContext(StorefrontThemeContext);
  if (!theme) {
    throw new Error(
      "useStorefrontTheme must be used within StorefrontThemeProvider",
    );
  }
  return theme;
}
