"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "../../contexts/UserAuthContext";
import DashboardSidebar from "../../../components/UserDashboard/DashboardSidebar";
import { useCartSync } from "@/hooks/useCartSync";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useUserAuth();
  const router = useRouter();
  useCartSync();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] transition-colors duration-300 dark:bg-[#020617]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] transition-colors duration-300 dark:bg-[#020617] dark:text-[#f8fafc]">
      <div className="mx-auto flex min-h-screen max-w-7xl gap-4 px-4 sm:px-6">
        <DashboardSidebar user={user} />
        <div className="min-w-0 flex-1 overflow-x-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}