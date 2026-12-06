import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import UserMetaCard from "../components/UserProfile/UserMetaCard";
import UserInfoCard from "../components/UserProfile/UserInfoCard";
import UserAddressCard from "../components/UserProfile/UserAddressCard";
import PageMeta from "../components/common/PageMeta";
import { userService, UserProfile } from "@/services/admin/user";

export default function UserProfiles() {
  const { token } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      fetchProfile();
    }
  }, [token]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await userService.getProfile(token!);
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (
    updatedData: Partial<UserProfile>,
  ): Promise<UserProfile> => {
    if (!token || !profile) {
      throw new Error("No authentication token or profile found");
    }

    const updated = await userService.updateProfile(token, updatedData);
    setProfile(updated);
    return updated;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400">
            {error || "Profile not found"}
          </p>
          <button
            onClick={fetchProfile}
            className="mt-4 px-4 py-2 bg-blue-600 text-admin-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Profile | GamersBD Admin"
        description="User profile page"
      />
      <PageBreadcrumb pageTitle="Profile" />
      <div className="rounded-2xl border border-admin-gray-200 bg-admin-white p-5 dark:border-admin-gray-800 dark:bg-admin-white/[0.03] lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-admin-gray-800 dark:text-admin-white/90 lg:mb-7">
          Profile
        </h3>
        <div className="space-y-6">
          <UserMetaCard profile={profile} onUpdate={handleProfileUpdate} />
          <UserInfoCard profile={profile} onUpdate={handleProfileUpdate} />
          <UserAddressCard profile={profile} onUpdate={handleProfileUpdate} />
        </div>
      </div>
    </>
  );
}
  