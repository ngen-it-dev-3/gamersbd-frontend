import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import PageMeta from "../components/common/PageMeta";
import UserMetaCard from "../components/UserProfile/UserMetaCard";
import UserInfoCard from "../components/UserProfile/UserInfoCard";
import UserAddressCard from "../components/UserProfile/UserAddressCard";
import { userService, UserProfile } from "@/services/admin/user";
import {
  ArrowPathIcon,
  ExclamationCircleIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function UserProfiles() {
  const { token } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) void fetchProfile();
  }, [token]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userService.getProfile(token!);
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (
    updatedData: Partial<UserProfile>
  ): Promise<UserProfile> => {
    if (!token || !profile) {
      throw new Error("No authentication token or profile found");
    }
    const updated = await userService.updateProfile(token, updatedData);
    setProfile(updated);
    return updated;
  };

  /* ------------------ Loading ------------------ */
  if (loading) {
    return (
      <>
        <PageMeta title="Profile | GamersBD Admin" description="User profile page" />
        <PageBreadcrumb pageTitle="Profile" />
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 dark:bg-slate-950">
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="h-52 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
            <div className="h-72 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
            <div className="h-64 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
          </div>
        </div>
      </>
    );
  }

  /* ------------------ Error ------------------ */
  if (error || !profile) {
    return (
      <>
        <PageMeta title="Profile | GamersBD Admin" description="User profile page" />
        <PageBreadcrumb pageTitle="Profile" />
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
              <ExclamationCircleIcon className="h-8 w-8 text-rose-600 dark:text-rose-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Unable to Load Profile
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {error || "Profile not found"}
            </p>
            <button
              onClick={() => void fetchProfile()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700"
            >
              <ArrowPathIcon className="h-4 w-4" />
              Try Again
            </button>
          </div>
        </div>
      </>
    );
  }

  /* ------------------ Main ------------------ */
  return (
    <>
      <PageMeta title="Profile | GamersBD Admin" description="User profile page" />
      {/* <PageBreadcrumb pageTitle="Profile" /> */}

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8">
            <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <UserCircleIcon className="h-3.5 w-3.5" />
              Account
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              My Profile
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage your personal information, contact details, and address.
            </p>
          </header>

          {/* Existing Cards (auto-styled if they use your design system) */}
          <div className="space-y-6">
            <UserMetaCard profile={profile} onUpdate={handleProfileUpdate} />
            <UserInfoCard profile={profile} onUpdate={handleProfileUpdate} />
            <UserAddressCard profile={profile} onUpdate={handleProfileUpdate} />
          </div>
        </div>
      </div>
    </>
  );
}