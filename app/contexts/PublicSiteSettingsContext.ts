"use client";

import { createContext } from "react";
import type { SiteSettings } from "@/services/admin/siteSetting.service";

export interface PublicSiteSettingsContextValue {
  settings: SiteSettings | null;
  isLoading: boolean;
}

export const PublicSiteSettingsContext =
  createContext<PublicSiteSettingsContextValue | null>(null);
