"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FaSave,
  FaGlobe,
  FaEnvelope,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaYoutube,
  FaLinkedin,
  FaDiscord,
  FaTwitch,
  FaSearch,
  FaUpload,
  FaTimes,
  FaSyncAlt,
  FaExclamationTriangle,
  FaSpinner,
  FaDollarSign,
  FaCode,
  FaCog,
} from "react-icons/fa";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import {
  siteSettingService,
  SiteSettings,
  withoutCustomerPageContent,
} from "@/services/admin/siteSetting.service";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-hot-toast";
import { uploadImage } from "@/services/imageUpload.service";

const defaultSocialLinks: SiteSettings["socialLinks"] = {
  facebook: "",
  twitter: "",
  instagram: "",
  youtube: "",
  linkedin: "",
  discord: "",
  twitch: "",
};

const textareaCls =
  "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 shadow-2xs transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-900 dark:text-white";

const monoTextareaCls =
  "block w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-xs font-medium text-slate-900 placeholder:font-sans placeholder:text-slate-400 shadow-2xs transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 sm:text-sm";

const SiteSettingsPage: React.FC = () => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [uploadingWhiteLogo, setUploadingWhiteLogo] = useState(false);
  const [uploadingDarkLogo, setUploadingDarkLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const whiteLogoInputRef = useRef<HTMLInputElement>(null);
  const darkLogoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<SiteSettings>>({
    siteName: "",
    siteTagline: "",
    siteDescription: "",
    siteLogo: "",
    siteLogoWhite: "",
    siteLogoDark: "",
    siteFavicon: "",
    siteBanner: "",
    contactEmail: "",
    contactPhone: "",
    contactAddress: "",
    socialLinks: defaultSocialLinks,
    metaTitle: "",
    metaDescription: "",
    metaKeywords: [],
    metaAuthor: "",
    footerCopyright: "",
    footerAboutText: "",
    currency: "",
    currencySymbol: "",
    shippingInfo: "",
    maintenanceMode: false,
    maintenanceMessage: "",
    googleAnalyticsId: "",
    facebookPixelId: "",
    customHeaderScript: "",
    customFooterScript: "",
  });

  const handleImageUpload = async (
    file: File,
    type: "logoWhite" | "logoDark" | "favicon" | "banner"
  ) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    const maxSize = type === "favicon" ? 1 : 5;
    if (file.size > maxSize * 1024 * 1024) {
      toast.error(`Image size should be less than ${maxSize}MB`);
      return;
    }

    const setUploading = {
      logoWhite: setUploadingWhiteLogo,
      logoDark: setUploadingDarkLogo,
      favicon: setUploadingFavicon,
      banner: setUploadingBanner,
    }[type];
    const settingField = {
      logoWhite: "siteLogoWhite",
      logoDark: "siteLogoDark",
      favicon: "siteFavicon",
      banner: "siteBanner",
    }[type];

    setUploading(true);
    try {
      const imageUrl = await uploadImage(file, token || undefined);
      setFormData((prev) => ({
        ...prev,
        [settingField]: imageUrl,
      }));
      toast.success(
        `${type.charAt(0).toUpperCase() + type.slice(1)} uploaded successfully`
      );
    } catch (error) {
      console.error(`Error uploading ${type}:`, error);
      toast.error(`Failed to upload ${type}`);
    } finally {
      setUploading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await siteSettingService.getSettings();
      setFormData({
        ...data,
        siteLogoWhite: data?.siteLogoWhite || data?.siteLogo || "",
        siteLogoDark: data?.siteLogoDark || data?.siteLogo || "",
        socialLinks: {
          ...defaultSocialLinks,
          ...(data?.socialLinks || {}),
        },
        metaKeywords: Array.isArray(data?.metaKeywords) ? data.metaKeywords : [],
      });
    } catch (error) {
      console.error("Error fetching settings:", error);
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      const socialLinkKeys = [
        "facebook",
        "twitter",
        "instagram",
        "youtube",
        "linkedin",
        "discord",
        "twitch",
      ] as const;
      const socialLinkKey = socialLinkKeys.find((key) => key === child);
      if (parent === "socialLinks" && socialLinkKey) {
        setFormData((prev) => ({
          ...prev,
          socialLinks: {
            ...(prev.socialLinks || defaultSocialLinks),
            [socialLinkKey]: type === "checkbox" ? String(checked) : value,
          },
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  const handleMetaKeywordsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const keywords = e.target.value
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
    setFormData((prev) => ({ ...prev, metaKeywords: keywords }));
  };

  const handleSave = async () => {
    if (!token) {
      toast.error("Please login to save settings");
      return;
    }

    setSaving(true);
    try {
      const updatedSettings = await siteSettingService.updateSettings(
        withoutCustomerPageContent(formData),
        token
      );
      setFormData(updatedSettings);
      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save settings"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!token) return;
    if (!confirm("Are you sure you want to reset all settings to default?"))
      return;

    try {
      const defaultSettings = await siteSettingService.resetSettings(token);
      setFormData(defaultSettings);
      toast.success("Settings reset to default");
    } catch (error) {
      console.error("Error resetting settings:", error);
      toast.error("Failed to reset settings");
    }
  };

  if (loading) {
    return (
      <>
        <PageMeta
          title="Site Settings | Admin"
          description="Manage site settings"
        />
        <PageBreadcrumb pageTitle="Site Settings" />
        <div className="flex min-h-[400px] items-center justify-center">
          <FaSpinner className="h-8 w-8 animate-spin text-orange-500" />
        </div>
      </>
    );
  }

  const tabs = [
    { id: "general", name: "General", icon: FaGlobe },
    { id: "contact", name: "Contact", icon: FaEnvelope },
    { id: "social", name: "Social Links", icon: FaFacebook },
    { id: "seo", name: "SEO & Meta", icon: FaSearch },
    { id: "footer", name: "Footer", icon: FaCog },
    { id: "payment", name: "Payment & Shipping", icon: FaDollarSign },
    { id: "scripts", name: "Scripts & Analytics", icon: FaCode },
    { id: "maintenance", name: "Maintenance", icon: FaExclamationTriangle },
  ];

  const socialFields = [
    {
      name: "socialLinks.facebook",
      label: "Facebook",
      value: formData.socialLinks?.facebook || "",
      placeholder: "https://facebook.com/yourpage",
      icon: <FaFacebook className="h-4 w-4 text-blue-600" />,
    },
    {
      name: "socialLinks.twitter",
      label: "Twitter",
      value: formData.socialLinks?.twitter || "",
      placeholder: "https://twitter.com/yourhandle",
      icon: <FaTwitter className="h-4 w-4 text-sky-500" />,
    },
    {
      name: "socialLinks.instagram",
      label: "Instagram",
      value: formData.socialLinks?.instagram || "",
      placeholder: "https://instagram.com/yourpage",
      icon: <FaInstagram className="h-4 w-4 text-pink-600" />,
    },
    {
      name: "socialLinks.youtube",
      label: "YouTube",
      value: formData.socialLinks?.youtube || "",
      placeholder: "https://youtube.com/c/yourchannel",
      icon: <FaYoutube className="h-4 w-4 text-rose-600" />,
    },
    {
      name: "socialLinks.linkedin",
      label: "LinkedIn",
      value: formData.socialLinks?.linkedin || "",
      placeholder: "https://linkedin.com/company/yourcompany",
      icon: <FaLinkedin className="h-4 w-4 text-blue-700" />,
    },
    {
      name: "socialLinks.discord",
      label: "Discord",
      value: formData.socialLinks?.discord || "",
      placeholder: "https://discord.gg/invite",
      icon: <FaDiscord className="h-4 w-4 text-indigo-500" />,
    },
    {
      name: "socialLinks.twitch",
      label: "Twitch",
      value: formData.socialLinks?.twitch || "",
      placeholder: "https://twitch.tv/yourchannel",
      icon: <FaTwitch className="h-4 w-4 text-purple-600" />,
    },
  ];

  return (
    <>
      <PageMeta
        title="Site Settings | Admin"
        description="Manage site settings"
      />

      <div className="space-y-6 p-5">
        {/* Header Banner */}
        <div className="overflow-hidden rounded-2xl border border-orange-500/15 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 dark:from-orange-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15 sm:flex-row sm:items-center sm:justify-between md:px-8">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
                <FaCog className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Site Configuration
                  </h2>
                  <span className="hidden rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline-block">
                    Storefront &amp; SEO
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                  Manage branding, contact details, social channels, SEO, analytics, and maintenance mode.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="outline"
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-xl border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-cyan-500/50 hover:bg-cyan-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
              >
                <FaSyncAlt className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Reset to Default</span>
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105 hover:shadow-lg active:scale-[0.99] sm:text-sm"
              >
                {saving ? (
                  <FaSpinner className="h-4 w-4 animate-spin" />
                ) : (
                  <FaSave className="h-4 w-4" />
                )}
                <span>{saving ? "Saving…" : "Save Changes"}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <nav
            aria-label="Site settings tabs"
            className="flex flex-wrap gap-1.5"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${isActive
                      ? "bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/20"
                      : "text-slate-600 hover:bg-orange-500/[0.07] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
                    }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content Card */}
        <div className="rounded-2xl border border-orange-500/15 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900 md:p-8">
          {/* General Tab */}
          {activeTab === "general" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  General Settings
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Brand identity, logo, favicon, banner, and store tagline.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {/* White Logo Upload */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <Label className="text-xs font-extrabold uppercase tracking-wider">
                    White Logo
                  </Label>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    For dark header and footer backgrounds.
                  </p>
                  <div className="mt-3">
                    {formData.siteLogoWhite ? (
                      <div className="relative inline-block">
                        <img
                          src={formData.siteLogoWhite}
                          alt="White Site Logo"
                          className="h-20 w-auto rounded-xl border border-slate-200 bg-white object-contain p-2 shadow-2xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              siteLogo: "",
                              siteLogoWhite: "",
                            }))
                          }
                          aria-label="Remove white site logo"
                          className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-sm transition hover:bg-rose-600"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => whiteLogoInputRef.current?.click()}
                        className="flex h-20 w-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-400/60 bg-white transition hover:border-orange-500 hover:bg-orange-50/40 dark:border-slate-700 dark:bg-slate-900"
                      >
                        <FaUpload className="h-5 w-5 text-orange-500" />
                        <span className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                          Upload White Logo
                        </span>
                      </div>
                    )}
                    <input
                      ref={whiteLogoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, "logoWhite");
                      }}
                      className="hidden"
                    />
                    {uploadingWhiteLogo && (
                      <FaSpinner className="mt-2 h-4 w-4 animate-spin text-orange-500" />
                    )}
                  </div>
                </div>

                {/* Dark Logo Upload */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <Label className="text-xs font-extrabold uppercase tracking-wider">
                    Dark Logo
                  </Label>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    For light header and footer backgrounds.
                  </p>
                  <div className="mt-3">
                    {formData.siteLogoDark ? (
                      <div className="relative inline-block">
                        <img
                          src={formData.siteLogoDark}
                          alt="Dark Site Logo"
                          className="h-20 w-auto rounded-xl border border-slate-200 bg-white object-contain p-2 shadow-2xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              siteLogo: "",
                              siteLogoDark: "",
                            }))
                          }
                          aria-label="Remove dark site logo"
                          className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-sm transition hover:bg-rose-600"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => darkLogoInputRef.current?.click()}
                        className="flex h-20 w-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-400/60 bg-white transition hover:border-orange-500 hover:bg-orange-50/40 dark:border-slate-700 dark:bg-slate-900"
                      >
                        <FaUpload className="h-5 w-5 text-orange-500" />
                        <span className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                          Upload Dark Logo
                        </span>
                      </div>
                    )}
                    <input
                      ref={darkLogoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, "logoDark");
                      }}
                      className="hidden"
                    />
                    {uploadingDarkLogo && (
                      <FaSpinner className="mt-2 h-4 w-4 animate-spin text-orange-500" />
                    )}
                  </div>
                </div>

                {/* Favicon Upload */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <Label className="text-xs font-extrabold uppercase tracking-wider">
                    Favicon
                  </Label>
                  <div className="mt-3">
                    {formData.siteFavicon ? (
                      <div className="relative inline-block">
                        <img
                          src={formData.siteFavicon}
                          alt="Favicon"
                          className="h-12 w-12 rounded-xl border border-slate-200 bg-white object-contain p-1.5 shadow-2xs dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, siteFavicon: "" })
                          }
                          aria-label="Remove favicon"
                          className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-sm transition hover:bg-rose-600"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => faviconInputRef.current?.click()}
                        className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-cyan-400/60 bg-white transition hover:border-cyan-500 hover:bg-cyan-50/40 dark:border-slate-700 dark:bg-slate-900"
                      >
                        <FaUpload className="h-4 w-4 text-cyan-500" />
                        <span className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                          Upload Icon
                        </span>
                      </div>
                    )}
                    <input
                      ref={faviconInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, "favicon");
                      }}
                      className="hidden"
                    />
                    {uploadingFavicon && (
                      <FaSpinner className="mt-2 h-4 w-4 animate-spin text-cyan-500" />
                    )}
                  </div>
                </div>

                {/* Banner Upload */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <Label className="text-xs font-extrabold uppercase tracking-wider">
                    Site Banner
                  </Label>
                  <div className="mt-3">
                    {formData.siteBanner ? (
                      <div className="relative inline-block">
                        <img
                          src={formData.siteBanner}
                          alt="Site Banner"
                          className="h-20 w-40 rounded-xl border border-slate-200 object-cover shadow-2xs dark:border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, siteBanner: "" })
                          }
                          aria-label="Remove site banner"
                          className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-sm transition hover:bg-rose-600"
                        >
                          <FaTimes className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => bannerInputRef.current?.click()}
                        className="flex h-20 w-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-400/60 bg-white transition hover:border-amber-500 hover:bg-amber-50/40 dark:border-slate-700 dark:bg-slate-900"
                      >
                        <FaUpload className="h-5 w-5 text-amber-500" />
                        <span className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                          Upload Banner
                        </span>
                      </div>
                    )}
                    <input
                      ref={bannerInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, "banner");
                      }}
                      className="hidden"
                    />
                    {uploadingBanner && (
                      <FaSpinner className="mt-2 h-4 w-4 animate-spin text-amber-500" />
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Site Name
                  </Label>
                  <Input
                    name="siteName"
                    value={formData.siteName || ""}
                    onChange={handleInputChange}
                    placeholder="Enter site name"
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Site Tagline
                  </Label>
                  <Input
                    name="siteTagline"
                    value={formData.siteTagline || ""}
                    onChange={handleInputChange}
                    placeholder="Enter site tagline"
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Site Description
                </Label>
                <textarea
                  name="siteDescription"
                  value={formData.siteDescription || ""}
                  onChange={handleInputChange}
                  rows={3}
                  className={textareaCls}
                  placeholder="Enter site description"
                />
              </div>
            </div>
          )}

          {/* Contact Tab */}
          {activeTab === "contact" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  Contact Information
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Public support email, phone number, and physical office address.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Contact Email
                  </Label>
                  <Input
                    name="contactEmail"
                    type="email"
                    value={formData.contactEmail || ""}
                    onChange={handleInputChange}
                    placeholder="support@example.com"
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Contact Phone
                  </Label>
                  <Input
                    name="contactPhone"
                    value={formData.contactPhone || ""}
                    onChange={handleInputChange}
                    placeholder="+8801234567890"
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Contact Address
                </Label>
                <textarea
                  name="contactAddress"
                  value={formData.contactAddress || ""}
                  onChange={handleInputChange}
                  rows={2}
                  className={textareaCls}
                  placeholder="Enter address"
                />
              </div>
            </div>
          )}

          {/* Social Links Tab */}
          {activeTab === "social" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  Social Media Links
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Community, streaming, and social profile URLs.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {socialFields.map((field) => (
                  <div
                    key={field.name}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-2xs dark:bg-slate-900">
                        {field.icon}
                      </span>
                      <Label className="text-xs font-extrabold uppercase tracking-wider">
                        {field.label}
                      </Label>
                    </div>
                    <Input
                      name={field.name}
                      value={field.value}
                      onChange={handleInputChange}
                      placeholder={field.placeholder}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SEO Tab */}
          {activeTab === "seo" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  SEO &amp; Meta Settings
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Default search engine title, description, keywords, and author metadata.
                </p>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Meta Title
                </Label>
                <Input
                  name="metaTitle"
                  value={formData.metaTitle || ""}
                  onChange={handleInputChange}
                  placeholder="Enter meta title"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Recommended length: 50–60 characters
                </p>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Meta Description
                </Label>
                <textarea
                  name="metaDescription"
                  value={formData.metaDescription || ""}
                  onChange={handleInputChange}
                  rows={2}
                  className={textareaCls}
                  placeholder="Enter meta description"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Recommended length: 150–160 characters
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Meta Keywords
                  </Label>
                  <Input
                    value={(formData.metaKeywords || []).join(", ")}
                    onChange={handleMetaKeywordsChange}
                    placeholder="gaming, gear, fitness, sports, bangladesh"
                  />
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Separate keywords with commas
                  </p>
                </div>

                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Meta Author
                  </Label>
                  <Input
                    name="metaAuthor"
                    value={formData.metaAuthor || ""}
                    onChange={handleInputChange}
                    placeholder="Enter author name"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Tab */}
          {activeTab === "footer" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  Footer Settings
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Copyright notice and short brand summary shown in the footer.
                </p>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Copyright Text
                </Label>
                <Input
                  name="footerCopyright"
                  value={formData.footerCopyright || ""}
                  onChange={handleInputChange}
                  placeholder="© 2026 Your Store. All rights reserved."
                />
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  About Text
                </Label>
                <textarea
                  name="footerAboutText"
                  value={formData.footerAboutText || ""}
                  onChange={handleInputChange}
                  rows={3}
                  className={textareaCls}
                  placeholder="Enter about text for footer"
                />
              </div>
            </div>
          )}

          {/* Payment & Shipping Tab */}
          {activeTab === "payment" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  Payment &amp; Shipping Settings
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Store currency formatting and delivery notes.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Currency
                  </Label>
                  <Input
                    name="currency"
                    value={formData.currency || ""}
                    onChange={handleInputChange}
                    placeholder="BDT"
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Currency Symbol
                  </Label>
                  <Input
                    name="currencySymbol"
                    value={formData.currencySymbol || ""}
                    onChange={handleInputChange}
                    placeholder="৳"
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Shipping Information
                </Label>
                <textarea
                  name="shippingInfo"
                  value={formData.shippingInfo || ""}
                  onChange={handleInputChange}
                  rows={3}
                  className={textareaCls}
                  placeholder="Enter shipping information"
                />
              </div>
            </div>
          )}

          {/* Scripts Tab */}
          {activeTab === "scripts" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  Analytics &amp; Scripts
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Tracking pixels, analytics IDs, and custom header/footer snippets.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Google Analytics ID
                  </Label>
                  <Input
                    name="googleAnalyticsId"
                    value={formData.googleAnalyticsId || ""}
                    onChange={handleInputChange}
                    placeholder="G-XXXXXXXXXX"
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Facebook Pixel ID
                  </Label>
                  <Input
                    name="facebookPixelId"
                    value={formData.facebookPixelId || ""}
                    onChange={handleInputChange}
                    placeholder="123456789012345"
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Custom Header Script
                </Label>
                <textarea
                  name="customHeaderScript"
                  value={formData.customHeaderScript || ""}
                  onChange={handleInputChange}
                  rows={4}
                  className={monoTextareaCls}
                  placeholder="<!-- Custom header scripts -->"
                />
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                  Custom Footer Script
                </Label>
                <textarea
                  name="customFooterScript"
                  value={formData.customFooterScript || ""}
                  onChange={handleInputChange}
                  rows={4}
                  className={monoTextareaCls}
                  placeholder="<!-- Custom footer scripts -->"
                />
              </div>
            </div>
          )}

          {/* Maintenance Tab */}
          {activeTab === "maintenance" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-base font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-lg">
                  Maintenance Mode
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Temporarily restrict public storefront traffic during updates.
                </p>
              </div>

              <label className="flex cursor-pointer items-start gap-4 rounded-2xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent p-4 transition hover:border-amber-500/40 dark:bg-amber-500/10">
                <input
                  type="checkbox"
                  name="maintenanceMode"
                  checked={!!formData.maintenanceMode}
                  onChange={handleInputChange}
                  className="mt-0.5 h-5 w-5 rounded border-amber-400 text-orange-500 focus:ring-orange-500"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Enable Maintenance Mode
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${formData.maintenanceMode
                          ? "bg-amber-500/20 text-amber-800 dark:text-amber-200"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        }`}
                    >
                      {formData.maintenanceMode ? "Active" : "Site Live"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                    When enabled, only admins can access the site. Regular
                    visitors will see the maintenance message.
                  </p>
                </div>
              </label>

              {formData.maintenanceMode && (
                <div>
                  <Label className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
                    Maintenance Message
                  </Label>
                  <textarea
                    name="maintenanceMessage"
                    value={formData.maintenanceMessage || ""}
                    onChange={handleInputChange}
                    rows={3}
                    className={textareaCls}
                    placeholder="We'll be back soon! Site is under maintenance."
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SiteSettingsPage;