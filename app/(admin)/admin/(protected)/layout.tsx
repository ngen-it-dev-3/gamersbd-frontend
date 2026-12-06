"use client";

import AppLayout from "@/components/admin/layout/AppLayout";
import ProtectedRoute from "@/components/admin/components/ProtectedRoute";

export default function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}
