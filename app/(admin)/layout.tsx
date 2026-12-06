"use client";

import { AppWrapper } from "@/components/admin/components/common/PageMeta";
import { AuthProvider } from "@/components/admin/context/AuthContext";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div id="admin-root" className="min-h-screen">
      <AuthProvider>
        <AppWrapper>{children}</AppWrapper>
      </AuthProvider>
    </div>
  );
}
