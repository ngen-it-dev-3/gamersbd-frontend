"use client";

import type { SyntheticEvent } from "react";
import { AppWrapper } from "@/components/admin/components/common/PageMeta";
import { AuthProvider } from "@/components/admin/context/AuthContext";

const handleAdminImageError = (event: SyntheticEvent<HTMLDivElement>) => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || image.dataset.imageFallback) return;

  image.dataset.imageFallback = "true";
  image.src = "/images/icons/file-image.svg";
  image.classList.add("bg-admin-gray-100", "p-2", "dark:bg-admin-gray-700");
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      id="admin-root"
      className="min-h-screen bg-admin-gray-50 text-admin-gray-900 dark:bg-admin-gray-950 dark:text-admin-gray-100"
      onErrorCapture={handleAdminImageError}
    >
      <AuthProvider>
        <AppWrapper>{children}</AppWrapper>
      </AuthProvider>
    </div>
  );
}
