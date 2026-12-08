"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  siteSettingService,
  type SiteSettings,
} from "@/services/admin/siteSetting.service";
import { PublicSiteSettingsContext } from "./PublicSiteSettingsContext";

export function PublicSiteSettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    siteSettingService
      .getSettings()
      .then((result) => {
        if (active) setSettings(result);
      })
      .catch((error: unknown) => {
        console.error("Failed to load public site settings:", error);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicSiteSettingsContext.Provider value={{ settings, isLoading }}>
      {children}
    </PublicSiteSettingsContext.Provider>
  );
}
