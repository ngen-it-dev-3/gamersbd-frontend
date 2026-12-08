"use client";

import { useContext } from "react";
import { PublicSiteSettingsContext } from "./PublicSiteSettingsContext";

export function usePublicSiteSettings() {
  const context = useContext(PublicSiteSettingsContext);
  if (!context) {
    throw new Error(
      "usePublicSiteSettings must be used within PublicSiteSettingsProvider",
    );
  }
  return context;
}
