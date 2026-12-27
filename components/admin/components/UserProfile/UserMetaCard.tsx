import { useState, useRef } from "react";
import { useModal } from "@/hooks/admin/useModal";
import { Modal } from "../ui/modal";
import { UserProfile } from "@/services/admin/user";
import { uploadImage } from "@/services/imageUpload.service";
import {
  Camera,
  Pencil,
  X,
  Loader2,
  UploadCloud,
  Image as ImageIcon,
  AlertCircle,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { FaFacebook } from "react-icons/fa";
import { BsInstagram, BsLinkedin, BsTwitter } from "react-icons/bs";
import Link from "next/link";

interface UserMetaCardProps {
  profile: UserProfile;
  onUpdate: (data: Partial<UserProfile>) => Promise<UserProfile>;
}

export default function UserMetaCard({ profile, onUpdate }: UserMetaCardProps) {
  const { isOpen, openModal, closeModal } = useModal();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: profile.name || "",
    avatar: profile.avatar || "",
    avatarFile: null as File | null,
    avatarPreview: profile.avatar || "",
    social: {
      facebook: profile.social?.facebook || "https://facebook.com/",
      twitter: profile.social?.twitter || "https://twitter.com/",
      linkedin: profile.social?.linkedin || "https://linkedin.com/",
      instagram: profile.social?.instagram || "https://instagram.com/",
    },
  });
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  /* ------------------ Image Handlers ------------------ */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    setUploadError(null);

    if (file) {
      if (!file.type.startsWith("image/")) {
        setUploadError("Please select an image file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setUploadError("Image size should be less than 5MB");
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      setFormData({ ...formData, avatarFile: file, avatarPreview: previewUrl });
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (formData.avatarPreview && formData.avatarPreview !== profile.avatar) {
      URL.revokeObjectURL(formData.avatarPreview);
    }
    setFormData({ ...formData, avatar: "", avatarFile: null, avatarPreview: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleChooseImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  /* ------------------ Save ------------------ */
  const handleSave = async () => {
    try {
      setSaving(true);
      setUploadError(null);

      let avatarData = formData.avatar;
      if (formData.avatarFile) {
        avatarData = await uploadImage(formData.avatarFile);
      }

      await onUpdate({
        name: formData.name,
        avatar: avatarData,
        social: formData.social,
      });

      if (formData.avatarPreview && formData.avatarPreview !== profile.avatar) {
        URL.revokeObjectURL(formData.avatarPreview);
      }
      closeModal();
    } catch (error) {
      console.error("Failed to update profile:", error);
      setUploadError("Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCloseModal = () => {
    if (formData.avatarPreview && formData.avatarPreview !== profile.avatar) {
      URL.revokeObjectURL(formData.avatarPreview);
    }
    setFormData({
      name: profile.name || "",
      avatar: profile.avatar || "",
      avatarFile: null,
      avatarPreview: profile.avatar || "",
      social: {
        facebook: profile.social?.facebook || "https://facebook.com/",
        twitter: profile.social?.twitter || "https://twitter.com/",
        linkedin: profile.social?.linkedin || "https://linkedin.com/",
        instagram: profile.social?.instagram || "https://instagram.com/",
      },
    });
    setUploadError(null);
    closeModal();
  };

  const getInitials = () => {
    return profile.name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  /* ------------------ Social Config ------------------ */
  const socials = [
    { id: "facebook", icon: FaFacebook, url: profile.social?.facebook, hover: "hover:text-blue-600 hover:border-blue-300" },
    { id: "twitter", icon: BsTwitter, url: profile.social?.twitter, hover: "hover:text-sky-500 hover:border-sky-300" },
    { id: "linkedin", icon: BsLinkedin, url: profile.social?.linkedin, hover: "hover:text-blue-700 hover:border-blue-400" },
    { id: "instagram", icon: BsInstagram, url: profile.social?.instagram, hover: "hover:text-pink-600 hover:border-pink-300" },
  ];

  /* ------------------ Render ------------------ */
  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="relative h-32 bg-gradient-to-r from-orange-500 to-rose-500">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay" />
        </div>
        
        <div className="relative px-6 pb-6 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between -mt-12 sm:-mt-16">
            
            {/* Left: Avatar & Info */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="group relative h-24 w-24 flex-none overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md dark:border-slate-900 dark:bg-slate-800 sm:h-32 sm:w-32">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      e.currentTarget.parentElement?.classList.add("flex", "items-center", "justify-center");
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-slate-400">
                    {getInitials()}
                  </div>
                )}
                <button
                  onClick={openModal}
                  className="absolute inset-0 flex items-center justify-center bg-slate-900/40 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <Camera className="h-8 w-8 text-white drop-shadow-md" />
                </button>
              </div>
              
              <div className="mb-1">
                <h4 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {profile.name}
                </h4>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700 ring-1 ring-inset ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {profile.role || "User"}
                  </span>
                  {profile.address?.city && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5" />
                      {profile.address.city}, {profile.address.country}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Actions & Socials */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                {socials.map((s) => s.url && (
                  <Link
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500 ${s.hover}`}
                    title={s.id}
                  >
                    <s.icon className="h-4 w-4" />
                  </Link>
                ))}
              </div>
              <button
                onClick={openModal}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                <Pencil className="h-4 w-4" /> Edit Profile
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------ Modal ------------------ */}
      <Modal isOpen={isOpen} onClose={handleCloseModal} className="max-w-[700px] m-4">
        <div onClick={(e) => e.stopPropagation()} className="relative flex flex-col w-full max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
          
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
            <div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white">Edit Profile</h4>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Update your personal details and social links.</p>
            </div>
            <button onClick={handleCloseModal} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Body */}
          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin">
              
              {uploadError && (
                <div className="mb-6 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                  <AlertCircle className="h-4 w-4 flex-none" /> {uploadError}
                </div>
              )}

              {/* Avatar Section */}
              <div className="mb-8">
                <h5 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Profile Picture</h5>
                <div className="flex items-center gap-6">
                  <div className="relative h-20 w-20 flex-none overflow-hidden rounded-full border-2 border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800">
                    {formData.avatarPreview ? (
                      <img src={formData.avatarPreview} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl font-bold text-slate-400">{getInitials()}</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleFileSelect} className="hidden" id="avatar-upload" />
                    <div className="flex flex-wrap gap-2">
                      <button onClick={handleChooseImageClick} type="button" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
                        <UploadCloud className="h-4 w-4" /> Choose Image
                      </button>
                      {formData.avatarPreview && (
                        <button onClick={handleRemoveImage} type="button" className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400">
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Max size: 5MB (JPG, PNG, WEBP)</p>
                  </div>
                </div>
              </div>

              {/* Basic Info */}
              <div className="mb-8">
                <h5 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Basic Information</h5>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">Display Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              {/* Social Links */}
              <div>
                <h5 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Social Links</h5>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { label: "Facebook", key: "facebook", icon: FaFacebook, placeholder: "https://facebook.com/..." },
                    { label: "X (Twitter)", key: "twitter", icon: BsTwitter, placeholder: "https://twitter.com/..." },
                    { label: "LinkedIn", key: "linkedin", icon: BsLinkedin, placeholder: "https://linkedin.com/in/..." },
                    { label: "Instagram", key: "instagram", icon: BsInstagram, placeholder: "https://instagram.com/..." },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                        <field.icon className="h-3.5 w-3.5" /> {field.label}
                      </label>
                      <input
                        type="text"
                        value={(formData.social as any)[field.key]}
                        onChange={(e) => setFormData({ ...formData, social: { ...formData.social, [field.key]: e.target.value } })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        placeholder={field.placeholder}
                      />
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-60"
              >
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </>
  );
}