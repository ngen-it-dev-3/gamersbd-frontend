"use client";

import { createContext, useContext } from "react";

export type StorefrontLanguage = "en" | "bn";

export function getStorefrontLanguageFromGoogleCookie(
  cookie: string,
): StorefrontLanguage {
  const match = cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return "en";

  try {
    const targetLanguage = decodeURIComponent(match[1]).split("/")[2];
    return targetLanguage === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

export interface LanguageContextValue {
  language: StorefrontLanguage;
  setLanguage: (language: StorefrontLanguage) => void;
  t: (text: string) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
