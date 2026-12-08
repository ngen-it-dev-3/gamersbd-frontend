"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import {
  canAccessAdminPath,
  getDefaultAdminPath,
} from "../auth/adminAccess";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { token, user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const hasRouteAccess = canAccessAdminPath(
    user?.role,
    pathname,
    user?.permissions,
  );

  useEffect(() => {
    if (!isLoading && !token) {
      router.replace("/admin/signin");
    } else if (!isLoading && token && user && !hasRouteAccess) {
      router.replace(getDefaultAdminPath(user.role, user.permissions));
    }
  }, [hasRouteAccess, isLoading, router, token, user]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-admin-gray-600 dark:text-admin-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!token) {
    return null;
  }

  if (!hasRouteAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <p className="text-admin-gray-700 dark:text-admin-gray-200">
          Your staff role does not have access to this page.
        </p>
      </div>
    );
  }

  // Render children if authenticated
  return <>{children}</>;
}