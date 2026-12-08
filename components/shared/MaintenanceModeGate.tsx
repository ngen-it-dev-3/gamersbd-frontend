"use client";

import type { ReactNode } from "react";
import { usePublicSiteSettings } from "@/app/contexts/usePublicSiteSettings";

export default function MaintenanceModeGate({
  children,
}: {
  children: ReactNode;
}) {
  const { settings } = usePublicSiteSettings();

  if (!settings?.maintenanceMode) return children;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#111827] px-6 py-16 text-center text-white">
      <div className="max-w-xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-orange-400">
          {settings.siteName || "GamersBD"}
        </p>
        <h1 className="mb-4 text-3xl font-bold sm:text-4xl">
          We&apos;ll be back soon
        </h1>
        <p className="text-base leading-7 text-gray-300">
          {settings.maintenanceMessage ||
            "Our store is temporarily unavailable while we make improvements."}
        </p>
      </div>
    </main>
  );
}
