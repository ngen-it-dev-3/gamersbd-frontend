// app/(dashboard)/profile/page.tsx
"use client";
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Shield,
  Calendar,
  Edit2,
  Save,
  X,
  Phone,
  MapPin,
  Globe,
  Camera,
  Key,
  Trash2,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import {
  FaFacebookF as Facebook,
  FaTwitter as Twitter,
  FaInstagram as Instagram,
  FaLinkedinIn as Linkedin,
} from "react-icons/fa";
import { useUserAuth } from "../../app/contexts/UserAuthContext";
import { uploadImage } from "@/services/imageUpload.service";

const fieldClassName =
  "w-full rounded-lg border border-[#cbd5e1] bg-[#ffffff] px-3 py-2 text-sm text-[#0f172a] placeholder-[#64748b] outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:border-[#334155] dark:bg-[#020617] dark:text-[#f8fafc] dark:placeholder-[#94a3b8]";

const cardRowClassName =
  "flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 dark:border-[#1e293b] dark:bg-[#1e293b]/40";

export default function UserProfile() {
  const { user, updateProfile, changePassword, deleteAccount } = useUserAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Form state
  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
    gender: user?.gender || "prefer_not_to_say",
    address: {
      street: user?.address?.street || "",
      city: user?.address?.city || "",
      state: user?.address?.state || "",
      postalCode: user?.address?.postalCode || "",
      country: user?.address?.country || "Bangladesh",
    },
    social: {
      facebook: user?.social?.facebook || "",
      twitter: user?.social?.twitter || "",
      instagram: user?.social?.instagram || "",
      linkedin: user?.social?.linkedin || "",
      discord: user?.social?.discord || "",
    },
    preferences: {
      newsletter: user?.preferences?.newsletter || false,
      emailNotifications: user?.preferences?.emailNotifications ?? true,
      theme: user?.preferences?.theme || "dark",
    },
  });

  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || "");

  const resetFormState = () => {
    setAvatarUrl(user?.avatar || "");
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setFormData({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      bio: user?.bio || "",
      gender: user?.gender || "prefer_not_to_say",
      address: {
        street: user?.address?.street || "",
        city: user?.address?.city || "",
        state: user?.address?.state || "",
        postalCode: user?.address?.postalCode || "",
        country: user?.address?.country || "Bangladesh",
      },
      social: {
        facebook: user?.social?.facebook || "",
        twitter: user?.social?.twitter || "",
        instagram: user?.social?.instagram || "",
        linkedin: user?.social?.linkedin || "",
        discord: user?.social?.discord || "",
      },
      preferences: {
        newsletter: user?.preferences?.newsletter || false,
        emailNotifications: user?.preferences?.emailNotifications ?? true,
        theme: user?.preferences?.theme || "dark",
      },
    });
  };

  useEffect(() => {
    if (!user || isEditing) return;
    resetFormState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isEditing]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a valid image file (JPEG, PNG, GIF, WEBP)");
      setTimeout(() => setError(""), 3000);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5MB");
      setTimeout(() => setError(""), 3000);
      return;
    }

    try {
      setAvatarUrl(await uploadImage(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
      setTimeout(() => setError(""), 3000);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (name.includes(".")) {
      const [parent, child] = name.split(".") as [
        keyof typeof formData,
        string,
      ];

      setFormData((prev) => {
        const parentValue = prev[parent];

        if (
          parentValue &&
          typeof parentValue === "object" &&
          !Array.isArray(parentValue)
        ) {
          return {
            ...prev,
            [parent]: {
              ...parentValue,
              [child]: type === "checkbox" ? checked : value,
            },
          };
        }

        return {
          ...prev,
          [parent]: { [child]: type === "checkbox" ? checked : value } as any,
        };
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const validatePasswordForm = () => {
    if (!passwordData.currentPassword) {
      setError("Current password is required");
      return false;
    }
    if (passwordData.newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return false;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("New passwords do not match");
      return false;
    }
    return true;
  };

  const handleSubmitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setSuccess("Password changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setIsChangingPassword(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to change password");
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const updateData: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        bio: formData.bio,
        gender: formData.gender,
        address: formData.address,
        social: formData.social,
        preferences: formData.preferences,
      };

      if (avatarUrl && avatarUrl !== user?.avatar) {
        updateData.avatar = avatarUrl;
      }

      await updateProfile(updateData);

      setSuccess("Profile updated successfully!");
      setIsEditing(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !confirm(
        "Are you sure you want to delete your account? This action cannot be undone!"
      )
    ) {
      return;
    }

    setIsDeletingAccount(true);
    setError("");
    setSuccess("");

    try {
      await deleteAccount();
    } catch (err: any) {
      setError(err.message || "Failed to delete account");
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const getFullName = () => {
    if (formData.firstName && formData.lastName) {
      return `${formData.firstName} ${formData.lastName}`;
    }
    return user?.name || "User";
  };

  const getUserInitials = () => {
    if (formData.firstName && formData.lastName) {
      return `${formData.firstName[0]}${formData.lastName[0]}`.toUpperCase();
    }
    return user?.name?.charAt(0).toUpperCase() || "U";
  };

  const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
    { value: "prefer_not_to_say", label: "Prefer not to say" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-20 text-[#0f172a] transition-colors duration-300 dark:text-[#f8fafc] sm:px-6">
      {/* Header with Edit/Save buttons */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-[#0f172a] dark:text-[#ffffff]">
          My Profile
        </h1>
        <div className="flex flex-wrap gap-3">
          {!isEditing && !isChangingPassword && (
            <>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setSuccess("");
                  setIsChangingPassword(true);
                }}
                className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700"
              >
                <Key size={18} />
                Change Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setSuccess("");
                  setIsEditing(true);
                }}
                className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700"
              >
                <Edit2 size={18} />
                Edit Profile
              </button>
            </>
          )}
          {(isEditing || isChangingPassword) && (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setIsChangingPassword(false);
                  resetFormState();
                }}
                className="flex items-center gap-2 rounded-lg border border-[#cbd5e1] bg-[#ffffff] px-4 py-2 text-sm font-medium text-[#1e293b] transition-colors hover:bg-[#f1f5f9] dark:border-[#334155] dark:bg-[#1e293b] dark:text-[#e2e8f0] dark:hover:bg-[#334155]"
              >
                <X size={18} />
                Cancel
              </button>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {isLoading ? "Saving..." : "Save Changes"}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
          <CheckCircle size={18} className="shrink-0" />
          {success}
        </div>
      )}
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Password Change Form */}
      {isChangingPassword && (
        <div className="mb-6 rounded-2xl border border-[#e2e8f0] bg-[#ffffff] p-6 shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
          <h3 className="mb-4 text-xl font-bold text-[#0f172a] dark:text-[#ffffff]">
            Change Password
          </h3>
          <form onSubmit={handleSubmitPasswordChange} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#475569] dark:text-[#94a3b8]">
                Current Password
              </label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                className={fieldClassName}
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[#475569] dark:text-[#94a3b8]">
                New Password
              </label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                className={fieldClassName}
                required
              />
              <p className="mt-1 text-xs text-[#64748b] dark:text-[#94a3b8]">
                Must be at least 6 characters
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[#475569] dark:text-[#94a3b8]">
                Confirm New Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                className={fieldClassName}
                required
              />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center gap-2 rounded-lg bg-purple-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700 disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {isLoading ? "Updating..." : "Update Password"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsChangingPassword(false);
                  resetFormState();
                }}
                className="rounded-lg border border-[#cbd5e1] bg-[#ffffff] px-6 py-2 text-sm font-medium text-[#1e293b] transition-colors hover:bg-[#f1f5f9] dark:border-[#334155] dark:bg-[#1e293b] dark:text-[#e2e8f0] dark:hover:bg-[#334155]"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Profile Card */}
      <div className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-[#ffffff] shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
        {/* Header with Avatar */}
        <div className="border-b border-[#e2e8f0] bg-gradient-to-r from-purple-500/15 via-indigo-500/10 to-transparent p-8 dark:border-[#1e293b]">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="relative shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 ring-4 ring-purple-500/20">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-white">
                    {getUserInitials()}
                  </span>
                )}
              </div>
              {isEditing && (
                <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-purple-600 p-2 text-white shadow-sm transition-colors hover:bg-purple-700">
                  <Camera size={16} />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="w-full flex-1">
              {!isEditing ? (
                <>
                  <h2 className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                    {getFullName()}
                  </h2>
                  <p className="mt-2 text-sm capitalize text-[#475569] dark:text-[#94a3b8]">
                    Role:{" "}
                    <span className="font-semibold text-orange-600 dark:text-orange-400">
                      {user?.role || "user"}
                    </span>
                  </p>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-3">
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      placeholder="First Name"
                      className={`${fieldClassName} min-w-[150px] flex-1`}
                    />
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      placeholder="Last Name"
                      className={`${fieldClassName} min-w-[150px] flex-1`}
                    />
                  </div>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`${fieldClassName} max-w-xs`}
                  >
                    {genderOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Email - Readonly */}
          <div className={cardRowClassName}>
            <Mail className="h-5 w-5 shrink-0 text-purple-600 dark:text-purple-400" />
            <div className="flex-1">
              <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                Email Address
              </p>
              <p className="font-medium text-[#0f172a] dark:text-[#ffffff]">
                {user?.email}
              </p>
            </div>
          </div>

          {/* Phone */}
          <div className={cardRowClassName}>
            <Phone className="h-5 w-5 shrink-0 text-purple-600 dark:text-purple-400" />
            <div className="flex-1">
              <p className="mb-1 text-sm text-[#64748b] dark:text-[#94a3b8]">
                Phone Number
              </p>
              {!isEditing ? (
                <p className="font-medium text-[#0f172a] dark:text-[#ffffff]">
                  {user?.phone || "Not provided"}
                </p>
              ) : (
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                  className={fieldClassName}
                />
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="flex items-start gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 dark:border-[#1e293b] dark:bg-[#1e293b]/40">
            <User className="mt-1 h-5 w-5 shrink-0 text-purple-600 dark:text-purple-400" />
            <div className="flex-1">
              <p className="mb-1 text-sm text-[#64748b] dark:text-[#94a3b8]">
                Bio
              </p>
              {!isEditing ? (
                <p className="text-[#0f172a] dark:text-[#e2e8f0]">
                  {user?.bio || "No bio added"}
                </p>
              ) : (
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Tell us about yourself"
                  rows={3}
                  className={`${fieldClassName} resize-none`}
                />
              )}
            </div>
          </div>

          {/* Address Section */}
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 dark:border-[#1e293b] dark:bg-[#1e293b]/40">
            <div className="mb-4 flex items-center gap-3">
              <MapPin className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <p className="text-sm font-medium text-[#475569] dark:text-[#94a3b8]">
                Address Information
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Street
                </label>
                {!isEditing ? (
                  <p className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {user?.address?.street || "Not provided"}
                  </p>
                ) : (
                  <input
                    type="text"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleInputChange}
                    placeholder="Street address"
                    className={fieldClassName}
                  />
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748b] dark:text-[#94a3b8]">
                  City
                </label>
                {!isEditing ? (
                  <p className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {user?.address?.city || "Not provided"}
                  </p>
                ) : (
                  <input
                    type="text"
                    name="address.city"
                    value={formData.address.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    className={fieldClassName}
                  />
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748b] dark:text-[#94a3b8]">
                  State
                </label>
                {!isEditing ? (
                  <p className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {user?.address?.state || "Not provided"}
                  </p>
                ) : (
                  <input
                    type="text"
                    name="address.state"
                    value={formData.address.state}
                    onChange={handleInputChange}
                    placeholder="State"
                    className={fieldClassName}
                  />
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Postal Code
                </label>
                {!isEditing ? (
                  <p className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {user?.address?.postalCode || "Not provided"}
                  </p>
                ) : (
                  <input
                    type="text"
                    name="address.postalCode"
                    value={formData.address.postalCode}
                    onChange={handleInputChange}
                    placeholder="Postal Code"
                    className={fieldClassName}
                  />
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Country
                </label>
                {!isEditing ? (
                  <p className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                    {user?.address?.country || "Not provided"}
                  </p>
                ) : (
                  <input
                    type="text"
                    name="address.country"
                    value={formData.address.country}
                    onChange={handleInputChange}
                    placeholder="Country"
                    className={fieldClassName}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Social Media Section */}
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 dark:border-[#1e293b] dark:bg-[#1e293b]/40">
            <div className="mb-4 flex items-center gap-3">
              <Globe className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <p className="text-sm font-medium text-[#475569] dark:text-[#94a3b8]">
                Social Media
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Facebook size={18} className="shrink-0 text-blue-600 dark:text-blue-400" />
                {!isEditing ? (
                  <p className="flex-1 truncate text-sm text-[#0f172a] dark:text-[#e2e8f0]">
                    {user?.social?.facebook || "Not connected"}
                  </p>
                ) : (
                  <input
                    type="url"
                    name="social.facebook"
                    value={formData.social.facebook}
                    onChange={handleInputChange}
                    placeholder="Facebook URL"
                    className={`${fieldClassName} flex-1`}
                  />
                )}
              </div>
              <div className="flex items-center gap-3">
                <Twitter size={18} className="shrink-0 text-sky-500 dark:text-sky-400" />
                {!isEditing ? (
                  <p className="flex-1 truncate text-sm text-[#0f172a] dark:text-[#e2e8f0]">
                    {user?.social?.twitter || "Not connected"}
                  </p>
                ) : (
                  <input
                    type="url"
                    name="social.twitter"
                    value={formData.social.twitter}
                    onChange={handleInputChange}
                    placeholder="Twitter URL"
                    className={`${fieldClassName} flex-1`}
                  />
                )}
              </div>
              <div className="flex items-center gap-3">
                <Instagram size={18} className="shrink-0 text-pink-600 dark:text-pink-400" />
                {!isEditing ? (
                  <p className="flex-1 truncate text-sm text-[#0f172a] dark:text-[#e2e8f0]">
                    {user?.social?.instagram || "Not connected"}
                  </p>
                ) : (
                  <input
                    type="url"
                    name="social.instagram"
                    value={formData.social.instagram}
                    onChange={handleInputChange}
                    placeholder="Instagram URL"
                    className={`${fieldClassName} flex-1`}
                  />
                )}
              </div>
              <div className="flex items-center gap-3">
                <Linkedin size={18} className="shrink-0 text-blue-700 dark:text-blue-400" />
                {!isEditing ? (
                  <p className="flex-1 truncate text-sm text-[#0f172a] dark:text-[#e2e8f0]">
                    {user?.social?.linkedin || "Not connected"}
                  </p>
                ) : (
                  <input
                    type="url"
                    name="social.linkedin"
                    value={formData.social.linkedin}
                    onChange={handleInputChange}
                    placeholder="LinkedIn URL"
                    className={`${fieldClassName} flex-1`}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 dark:border-[#1e293b] dark:bg-[#1e293b]/40">
            <div className="mb-4 flex items-center gap-3">
              <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <p className="text-sm font-medium text-[#475569] dark:text-[#94a3b8]">
                Preferences
              </p>
            </div>
            <div className="space-y-3">
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                  Newsletter Subscription
                </span>
                {!isEditing ? (
                  <span
                    className={`rounded px-2.5 py-1 text-xs font-medium ${user?.preferences?.newsletter
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
                      }`}
                  >
                    {user?.preferences?.newsletter ? "Subscribed" : "Not Subscribed"}
                  </span>
                ) : (
                  <input
                    type="checkbox"
                    name="preferences.newsletter"
                    checked={formData.preferences.newsletter}
                    onChange={handleInputChange}
                    className="h-5 w-5 rounded border-[#cbd5e1] text-purple-600 focus:ring-purple-500"
                  />
                )}
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                  Email Notifications
                </span>
                {!isEditing ? (
                  <span
                    className={`rounded px-2.5 py-1 text-xs font-medium ${user?.preferences?.emailNotifications
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
                      }`}
                  >
                    {user?.preferences?.emailNotifications ? "Enabled" : "Disabled"}
                  </span>
                ) : (
                  <input
                    type="checkbox"
                    name="preferences.emailNotifications"
                    checked={formData.preferences.emailNotifications}
                    onChange={handleInputChange}
                    className="h-5 w-5 rounded border-[#cbd5e1] text-purple-600 focus:ring-purple-500"
                  />
                )}
              </label>
            </div>
          </div>

          {/* Account Status - Readonly */}
          <div className={cardRowClassName}>
            <Shield className="h-5 w-5 shrink-0 text-purple-600 dark:text-purple-400" />
            <div>
              <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                Account Status
              </p>
              <p
                className={`font-medium capitalize ${(user?.status || "active").toLowerCase() === "active"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                  }`}
              >
                {user?.status || "Active"}
              </p>
            </div>
          </div>

          {/* Member Since - Readonly */}
          <div className={cardRowClassName}>
            <Calendar className="h-5 w-5 shrink-0 text-purple-600 dark:text-purple-400" />
            <div>
              <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                Member Since
              </p>
              <p className="font-medium text-[#0f172a] dark:text-[#ffffff]">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                  : new Date().getFullYear()}
              </p>
            </div>
          </div>

          {/* Account Stats - Readonly */}
          {user?.stats && (
            <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 dark:border-[#1e293b] dark:bg-[#1e293b]/40 md:grid-cols-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                  {user.stats.totalOrders || 0}
                </p>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Orders
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                  ${user.stats.totalSpent || 0}
                </p>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Total Spent
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                  {user.stats.loginCount || 0}
                </p>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Logins
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                  {user.stats.reviewsWritten || 0}
                </p>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Reviews
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Account Section */}
      <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/30 dark:bg-rose-500/10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-rose-700 dark:text-rose-400">
              <Trash2 size={20} />
              Delete Account
            </h3>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#94a3b8]">
              Once you delete your account, there is no going back. This action is
              permanent.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={isDeletingAccount}
            className="flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
          >
            {isDeletingAccount ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Trash2 size={18} />
            )}
            {isDeletingAccount ? "Deleting..." : "Delete My Account"}
          </button>
        </div>
      </div>
    </div>
  );
}