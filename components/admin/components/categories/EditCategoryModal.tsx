import React, { useState, useEffect, useRef } from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PhotoIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
  FolderIcon,
  SparklesIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  ArrowUpTrayIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { uploadImage } from "@/services/imageUpload.service";
import {
  categoryLandingPages,
  defaultLandingSections,
  getDefaultLandingSections,
  getLandingVariantForCategory,
} from "@/data/category-landings";
import type {
  LandingSection,
  LandingSectionType,
} from "@/data/category-landings/types";

interface Category {
  _id: string;
  name: string;
  slug?: string;
  description: string | null;
  image: string | null;
  imageAlt?: string | null;
  bannerImage?: string | null;
  icon?: string | null;
  parent: {
    _id: string;
    name: string;
  } | null;
  level: number;
  order?: number;
  featured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  landingPage?: {
    sectionsConfigured?: boolean;
    eyebrow?: string;
    title?: string;
    highlight?: string;
    description?: string;
    heroNote?: string;
    guideEyebrow?: string;
    guideTitle?: string;
    guideDescription?: string;
    themeColor?: string;
    sections?: LandingSection[];
  };
  isActive?: boolean;
  createdAt?: string;
  __v?: number;
}

interface EditCategoryModalProps {
  isOpen: boolean;
  category: Category | null;
  onClose: () => void;
  onSave: (updatedData: any) => Promise<void>;
  categories: Category[];
}

type LandingCopyField =
  | "eyebrow"
  | "title"
  | "highlight"
  | "description"
  | "heroNote"
  | "guideEyebrow"
  | "guideTitle"
  | "guideDescription";

type ModalSectionKey = "basic" | "media" | "landing" | "seo" | "display";

const landingSectionTypes: Array<{
  value: LandingSectionType;
  label: string;
}> = [
  { value: "trending", label: "Trending products" },
  { value: "subcategories", label: "Subcategory cards" },
  { value: "catalog", label: "Product catalog with filters" },
  { value: "collections", label: "Curated collections" },
  { value: "top-rated", label: "Top-rated products" },
  { value: "guide", label: "Editorial guide banner" },
  { value: "value-props", label: "Service / value strip" },
  { value: "product-strip", label: "Additional product shelf" },
  { value: "category-grid", label: "Additional category grid" },
  { value: "editorial", label: "Image and text feature" },
  { value: "text", label: "Text / call to action" },
];

const CORE_LANDING_SECTION_IDS = new Set([
  "trending",
  "subcategories",
  "catalog",
  "collections",
  "top-rated",
  "guide",
  "value-props",
]);

const CORE_LANDING_SECTION_TYPES = new Set([
  "trending",
  "subcategories",
  "catalog",
  "collections",
  "top-rated",
  "guide",
  "value-props",
]);

const LANDING_COPY_FIELDS: Array<{
  key: LandingCopyField;
  label: string;
  maxLength: number;
  multiline?: boolean;
}> = [
  { key: "eyebrow", label: "Hero eyebrow", maxLength: 80 },
  { key: "title", label: "Hero title", maxLength: 100 },
  { key: "highlight", label: "Hero highlighted text", maxLength: 100 },
  {
    key: "description",
    label: "Hero description",
    maxLength: 500,
    multiline: true,
  },
  { key: "heroNote", label: "Hero note", maxLength: 160 },
  { key: "guideEyebrow", label: "Guide eyebrow", maxLength: 80 },
  { key: "guideTitle", label: "Guide title", maxLength: 160 },
  {
    key: "guideDescription",
    label: "Guide description",
    maxLength: 500,
    multiline: true,
  },
];

const inputCls =
  "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 shadow-2xs focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-900 dark:text-white transition";

const compactInputCls =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 shadow-2xs focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-900 dark:text-white transition";

const SectionBlock: React.FC<{
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
  children: React.ReactNode;
}> = ({ id, icon, title, subtitle, badge, children }) => (
  <section
    id={id}
    className="scroll-mt-6 rounded-2xl border border-orange-500/15 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
  >
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-md shadow-orange-500/20">
          {icon}
        </span>
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white sm:text-base">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {badge && (
        <span className="rounded-full bg-orange-500/10 px-3 py-1 text-[11px] font-extrabold text-orange-600 dark:text-orange-400">
          {badge}
        </span>
      )}
    </div>
    {children}
  </section>
);

const EditCategoryModal: React.FC<EditCategoryModalProps> = ({
  isOpen,
  category,
  onClose,
  onSave,
  categories,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    parent: "",
    image: "",
    imageAlt: "",
    bannerImage: "",
    icon: "",
    metaTitle: "",
    metaDescription: "",
    landingPage: {
      eyebrow: "",
      title: "",
      highlight: "",
      description: "",
      heroNote: "",
      guideEyebrow: "",
      guideTitle: "",
      guideDescription: "",
      themeColor: "",
      sections: defaultLandingSections.map((section) => ({ ...section })),
    },
    order: 0,
    featured: false,
    isActive: true,
  });

  const [activeNav, setActiveNav] = useState<ModalSectionKey>("basic");
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [bannerPreview, setBannerPreview] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingLandingImageId, setUploadingLandingImageId] = useState<
    string | null
  >(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const contentScrollRef = useRef<HTMLDivElement>(null);

  const updateLandingSection = (
    index: number,
    patch: Partial<LandingSection>
  ) => {
    setFormData((previous) => ({
      ...previous,
      landingPage: {
        ...previous.landingPage,
        sections: previous.landingPage.sections.map((section, sectionIndex) =>
          sectionIndex === index ? { ...section, ...patch } : section
        ),
      },
    }));
  };

  const handleLandingSectionImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    sectionId: string,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type,
      )
    ) {
      alert("Please upload a valid image file (JPEG, PNG, WEBP, or GIF)");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Image size must be less than 2MB");
      event.target.value = "";
      return;
    }

    setUploadingLandingImageId(sectionId);
    try {
      const imageUrl = await uploadImage(file);
      setFormData((previous) => ({
        ...previous,
        landingPage: {
          ...previous.landingPage,
          sections: previous.landingPage.sections.map((section) =>
            section.id === sectionId ? { ...section, image: imageUrl } : section,
          ),
        },
      }));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to upload image");
    } finally {
      setUploadingLandingImageId(null);
      event.target.value = "";
    }
  };

  const moveLandingSection = (index: number, offset: -1 | 1) => {
    setFormData((previous) => {
      const sections = [...previous.landingPage.sections];
      const target = index + offset;
      if (target < 0 || target >= sections.length) return previous;
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return {
        ...previous,
        landingPage: {
          ...previous.landingPage,
          sections: sections.map((section, sectionIndex) => ({
            ...section,
            order: sectionIndex + 1,
          })),
        },
      };
    });
  };

  const addLandingSection = () => {
    setFormData((previous) => {
      const sections = previous.landingPage.sections;
      if (sections.length >= 20) return previous;
      return {
        ...previous,
        landingPage: {
          ...previous.landingPage,
          sections: [
            ...sections,
            {
              id: `section-${Date.now()}`,
              type: "product-strip",
              enabled: true,
              order: sections.length + 1,
              eyebrow: "",
              title: "New product shelf",
              description: "",
              image: "",
              buttonText: "",
              buttonUrl: "",
              productLimit: 4,
            },
          ],
        },
      };
    });
  };

  const removeLandingSection = (index: number) => {
    setFormData((previous) => ({
      ...previous,
      landingPage: {
        ...previous.landingPage,
        sections: previous.landingPage.sections
          .filter((_, sectionIndex) => sectionIndex !== index)
          .map((section, sectionIndex) => ({
            ...section,
            order: sectionIndex + 1,
          })),
      },
    }));
  };

  useEffect(() => {
    if (category) {
      const landingVariant = getLandingVariantForCategory(category.slug);
      setFormData({
        name: category.name || "",
        description: category.description || "",
        parent: category.parent?._id || "",
        image: category.image || "",
        imageAlt: category.imageAlt || "",
        bannerImage: category.bannerImage || "",
        icon: category.icon || "",
        metaTitle: category.metaTitle || "",
        metaDescription: category.metaDescription || "",
        landingPage: {
          eyebrow: category.landingPage?.eyebrow || "",
          title: category.landingPage?.title || "",
          highlight: category.landingPage?.highlight || "",
          description: category.landingPage?.description || "",
          heroNote: category.landingPage?.heroNote || "",
          guideEyebrow: category.landingPage?.guideEyebrow || "",
          guideTitle: category.landingPage?.guideTitle || "",
          guideDescription: category.landingPage?.guideDescription || "",
          themeColor:
            category.landingPage?.themeColor ||
            (landingVariant
              ? categoryLandingPages[landingVariant].themeColor
              : "#e87831"),
          sections:
            category.landingPage?.sectionsConfigured &&
            (category.landingPage.sections?.length || 0) > 0
              ? category.landingPage.sections?.map((section) => ({
                  ...section,
                })) || []
              : landingVariant
                ? getDefaultLandingSections(landingVariant)
                : defaultLandingSections.map((section) => ({ ...section })),
        },
        order: category.order || 0,
        featured: category.featured || false,
        isActive: category.isActive !== undefined ? category.isActive : true,
      });
      setImagePreview(category.image || "");
      setBannerPreview(category.bannerImage || "");
      setActiveNav("basic");
    }
  }, [category]);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "image" | "banner"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a valid image file (JPEG, PNG, WEBP, or GIF)");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size must be less than 2MB");
      return;
    }

    if (type === "image") {
      setUploadingImage(true);
    } else {
      setUploadingBanner(true);
    }

    try {
      const imageUrl = await uploadImage(file);
      if (type === "image") {
        setImagePreview(imageUrl);
        setFormData((previous) => ({ ...previous, image: imageUrl }));
      } else {
        setBannerPreview(imageUrl);
        setFormData((previous) => ({ ...previous, bannerImage: imageUrl }));
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to upload image");
    } finally {
      if (type === "image") {
        setUploadingImage(false);
      } else {
        setUploadingBanner(false);
      }
    }
  };

  const removeImage = (type: "image" | "banner") => {
    if (type === "image") {
      setImagePreview("");
      setFormData((previous) => ({ ...previous, image: "" }));
      if (imageInputRef.current) imageInputRef.current.value = "";
    } else {
      setBannerPreview("");
      setFormData((previous) => ({ ...previous, bannerImage: "" }));
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  };

  const getAvailableParents = () => {
    if (!category) return [];

    return categories.filter((c) => {
      if (c._id === category._id) return false;
      if (category.level === 1 && c.level === 1) return false;
      if (c.parent?._id === category._id) return false;
      return true;
    });
  };

  const scrollToSection = (key: ModalSectionKey, elementId: string) => {
    setActiveNav(key);
    const target = document.getElementById(elementId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (contentScrollRef.current) {
      contentScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const updatedData: any = {
        name: formData.name,
        description: formData.description || null,
        image: formData.image || null,
        imageAlt: formData.imageAlt || null,
        bannerImage: formData.bannerImage || null,
        icon: formData.icon || null,
        metaTitle: formData.metaTitle || null,
        metaDescription: formData.metaDescription || null,
        landingPage: formData.landingPage,
        order: parseInt(formData.order.toString(), 10) || 0,
        featured: formData.featured,
        isActive: formData.isActive,
      };

      const currentParentId = category?.parent?._id || "";
      const newParentId = formData.parent;

      if (newParentId === "") {
        updatedData.parent = null;
        updatedData.level = 0;
      } else if (newParentId !== currentParentId) {
        updatedData.parent = newParentId;
        const parentCategory = categories.find((c) => c._id === newParentId);
        if (parentCategory) {
          updatedData.level = parentCategory.level + 1;
        }
      } else {
        updatedData.level = category?.level;
      }

      await onSave(updatedData);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !category) return null;

  const isBusy =
    saving || uploadingImage || uploadingBanner || uploadingLandingImageId !== null;

  const navItems: Array<{
    key: ModalSectionKey;
    targetId: string;
    label: string;
    icon: React.ReactNode;
    show?: boolean;
  }> = [
    {
      key: "basic",
      targetId: "modal-sec-basic",
      label: "Basic Information",
      icon: <FolderIcon className="h-4 w-4" />,
    },
    {
      key: "media",
      targetId: "modal-sec-media",
      label: "Images & Icons",
      icon: <PhotoIcon className="h-4 w-4" />,
    },
    {
      key: "landing",
      targetId: "modal-sec-landing",
      label: "Landing Page",
      icon: <SparklesIcon className="h-4 w-4" />,
      show: category.level === 0,
    },
    {
      key: "seo",
      targetId: "modal-sec-seo",
      label: "SEO Settings",
      icon: <MagnifyingGlassIcon className="h-4 w-4" />,
    },
    {
      key: "display",
      targetId: "modal-sec-display",
      label: "Display Settings",
      icon: <AdjustmentsHorizontalIcon className="h-4 w-4" />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit Category"
      className="fixed inset-0 z-50 flex h-screen w-screen overflow-hidden bg-slate-100/95 backdrop-blur-xs dark:bg-slate-950"
    >
      <form
        onSubmit={handleSubmit}
        className="flex h-full w-full flex-col md:flex-row"
      >
        {/* Left Sidebar inside Full-Screen Modal */}
        <aside className="flex w-full shrink-0 flex-col justify-between border-b border-orange-500/15 bg-white dark:border-slate-800 dark:bg-slate-900 md:h-full md:w-72 md:border-b-0 md:border-r">
          <div>
            {/* Sidebar Header */}
            <div className="flex items-center justify-between border-b border-orange-500/15 bg-gradient-to-br from-orange-500/10 via-amber-500/10 to-cyan-500/10 px-5 py-4 dark:from-orange-500/15 dark:to-cyan-500/15 md:py-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-md shadow-orange-500/25">
                  <FolderIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-base font-extrabold text-slate-900 dark:text-white">
                      Edit Category
                    </h2>
                    <span className="rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      L{category.level}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {category.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                className="rounded-xl p-1.5 text-slate-500 transition hover:bg-white/80 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white md:hidden"
                aria-label="Close modal"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Section Links */}
            <nav
              aria-label="Category editor sections"
              className="flex gap-1.5 overflow-x-auto p-3 md:flex-col md:space-y-1 md:overflow-visible md:p-3.5"
            >
              {navItems
                .filter((item) => item.show !== false)
                .map((item) => {
                  const isActive = activeNav === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => scrollToSection(item.key, item.targetId)}
                      className={`group flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all sm:text-sm md:w-full ${
                        isActive
                          ? "bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/20"
                          : "text-slate-600 hover:bg-orange-500/[0.08] hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-700 group-hover:bg-orange-500/15 group-hover:text-orange-600 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
            </nav>
          </div>

          {/* Sidebar Bottom Actions */}
          <div className="hidden space-y-2.5 border-t border-slate-200/80 p-4 dark:border-slate-800 md:block">
            <button
              type="submit"
              disabled={isBusy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105 hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4 stroke-[2.5]" />
                  <span>Save Changes</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <XMarkIcon className="h-4 w-4" />
              <span>Close Modal</span>
            </button>
          </div>
        </aside>

        {/* Right Full-Height Scrollable Editor */}
        <div
          ref={contentScrollRef}
          className="flex-1 overflow-y-auto bg-slate-50/80 dark:bg-slate-950"
        >
          {/* Top Bar inside Right Pane */}
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 py-3.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-8">
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                Full-Screen Category Editor
              </p>
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                {formData.name || category.name}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-rose-500/40 hover:bg-rose-50/50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 md:inline-flex disabled:opacity-50"
            >
              <XMarkIcon className="h-4 w-4" />
              <span>Esc / Close</span>
            </button>
          </div>

          <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-8">
            {/* Basic Information */}
            <SectionBlock
              id="modal-sec-basic"
              icon={<FolderIcon className="h-4 w-4" />}
              title="Basic Information"
              subtitle="Category title, summary, and hierarchy level."
            >
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="cat-name"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className={inputCls}
                    placeholder="Enter category name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cat-description"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Description
                  </label>
                  <textarea
                    id="cat-description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    className={inputCls}
                    placeholder="Enter category description"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cat-parent"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Parent Category
                  </label>
                  <select
                    id="cat-parent"
                    value={formData.parent}
                    onChange={(e) =>
                      setFormData({ ...formData, parent: e.target.value })
                    }
                    className={inputCls}
                  >
                    <option value="">None (Top Level)</option>
                    {getAvailableParents().map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name} {cat.level === 0 ? "(Parent)" : "(Child)"}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Leave empty to make this a top-level category.
                  </p>

                  {formData.parent ? (
                    <div className="mt-2.5 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-800 dark:text-cyan-200">
                      This will become a{" "}
                      <span className="font-extrabold">sub-category</span> of{" "}
                      {categories.find((c) => c._id === formData.parent)?.name}
                    </div>
                  ) : (
                    <div className="mt-2.5 rounded-xl border border-orange-500/25 bg-orange-500/10 px-3.5 py-2 text-xs font-semibold text-orange-800 dark:text-orange-200">
                      This will become a{" "}
                      <span className="font-extrabold">
                        top-level category
                      </span>{" "}
                      with level 0
                    </div>
                  )}
                </div>
              </div>
            </SectionBlock>

            {/* Images & Icons */}
            <SectionBlock
              id="modal-sec-media"
              icon={<PhotoIcon className="h-4 w-4" />}
              title="Images & Icons"
              subtitle="Thumbnail artwork, optional wide banner, and emoji icon."
              badge="Max 2MB"
            >
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Category Image
                  </label>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    {imagePreview ? (
                      <div className="relative h-24 w-24 shrink-0">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-24 w-24 rounded-xl border border-slate-200 object-cover shadow-2xs dark:border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage("image")}
                          className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-sm transition hover:bg-rose-600"
                          aria-label="Remove category image"
                        >
                          <XMarkIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-orange-400/60 bg-slate-50 dark:border-slate-700 dark:bg-slate-950/60">
                        <PhotoIcon className="h-8 w-8 text-slate-400" />
                      </div>
                    )}

                    <div className="flex-1">
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => handleImageUpload(e, "image")}
                        className="sr-only"
                        id="edit-image-upload"
                      />
                      <label
                        htmlFor="edit-image-upload"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-orange-500/50 hover:bg-orange-50/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
                      >
                        {uploadingImage ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
                            <span>Uploading…</span>
                          </>
                        ) : (
                          <>
                            <ArrowUpTrayIcon className="h-4 w-4 text-orange-500" />
                            <span>Change Image</span>
                          </>
                        )}
                      </label>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Max 2MB · JPG, PNG, WEBP, GIF
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <input
                      type="text"
                      value={formData.imageAlt}
                      onChange={(e) =>
                        setFormData({ ...formData, imageAlt: e.target.value })
                      }
                      className={inputCls}
                      placeholder="Image alt text (for accessibility)"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Banner Image (Optional)
                  </label>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    {bannerPreview ? (
                      <div className="relative h-20 w-36 shrink-0">
                        <img
                          src={bannerPreview}
                          alt="Banner Preview"
                          className="h-20 w-36 rounded-xl border border-slate-200 object-cover shadow-2xs dark:border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage("banner")}
                          className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-sm transition hover:bg-rose-600"
                          aria-label="Remove banner image"
                        >
                          <XMarkIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex h-20 w-36 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-orange-400/60 bg-slate-50 dark:border-slate-700 dark:bg-slate-950/60">
                        <PhotoIcon className="h-7 w-7 text-slate-400" />
                      </div>
                    )}

                    <div className="flex-1">
                      <input
                        ref={bannerInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => handleImageUpload(e, "banner")}
                        className="sr-only"
                        id="edit-banner-upload"
                      />
                      <label
                        htmlFor="edit-banner-upload"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-cyan-500/50 hover:bg-cyan-50/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
                      >
                        {uploadingBanner ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                            <span>Uploading…</span>
                          </>
                        ) : (
                          <>
                            <ArrowUpTrayIcon className="h-4 w-4 text-cyan-500" />
                            <span>Change Banner</span>
                          </>
                        )}
                      </label>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Recommended size: 1200×400px
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cat-icon"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Icon (Emoji)
                  </label>
                  <input
                    id="cat-icon"
                    type="text"
                    value={formData.icon}
                    onChange={(e) =>
                      setFormData({ ...formData, icon: e.target.value })
                    }
                    className={inputCls}
                    placeholder="e.g., 🎮, 🏋️, ⚽"
                    maxLength={2}
                  />
                </div>
              </div>
            </SectionBlock>

            {/* Storefront Landing Page (Top-Level Categories) */}
            {category.level === 0 && (
              <SectionBlock
                id="modal-sec-landing"
                icon={<SparklesIcon className="h-4 w-4" />}
                title="Storefront Landing Page"
                subtitle="Customize hero copy, theme accent color, and dynamic sections."
                badge="Top-Level CMS"
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label
                      htmlFor="landing-theme-color"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                    >
                      Landing page base color
                    </label>
                    <div className="flex items-center gap-3 rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2 dark:border-slate-700 dark:bg-slate-950/60">
                      <input
                        id="landing-theme-color"
                        type="color"
                        value={formData.landingPage.themeColor || "#e87831"}
                        onChange={(event) =>
                          setFormData((previous) => ({
                            ...previous,
                            landingPage: {
                              ...previous.landingPage,
                              themeColor: event.target.value,
                            },
                          }))
                        }
                        className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0.5 dark:border-slate-700"
                      />
                      <span className="font-mono text-sm font-bold uppercase text-slate-700 dark:text-slate-200">
                        {formData.landingPage.themeColor || "#e87831"}
                      </span>
                    </div>
                  </div>

                  {LANDING_COPY_FIELDS.map((field) => (
                    <div
                      key={field.key}
                      className={field.multiline ? "md:col-span-2" : ""}
                    >
                      <label
                        htmlFor={`landing-${field.key}`}
                        className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                      >
                        {field.label}
                      </label>
                      {field.multiline ? (
                        <textarea
                          id={`landing-${field.key}`}
                          value={
                            formData.landingPage[field.key as LandingCopyField]
                          }
                          maxLength={field.maxLength}
                          rows={2}
                          onChange={(event) =>
                            setFormData((previous) => ({
                              ...previous,
                              landingPage: {
                                ...previous.landingPage,
                                [field.key]: event.target.value,
                              },
                            }))
                          }
                          className={inputCls}
                        />
                      ) : (
                        <input
                          id={`landing-${field.key}`}
                          value={
                            formData.landingPage[field.key as LandingCopyField]
                          }
                          maxLength={field.maxLength}
                          onChange={(event) =>
                            setFormData((previous) => ({
                              ...previous,
                              landingPage: {
                                ...previous.landingPage,
                                [field.key]: event.target.value,
                              },
                            }))
                          }
                          className={inputCls}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Landing Page Sections */}
                <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        Landing page sections (
                        {formData.landingPage.sections.length}/20)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Toggle visibility, reorder blocks, or add extra shelves.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addLandingSection}
                      disabled={formData.landingPage.sections.length >= 20}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <PlusIcon className="h-4 w-4 stroke-[2.5]" />
                      <span>Add section</span>
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {formData.landingPage.sections.map((section, index) => (
                      <div
                        key={section.id}
                        className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
                      >
                        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5 dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <span className="rounded-lg bg-orange-500/10 px-2 py-0.5 text-[11px] font-extrabold text-orange-600 dark:text-orange-400">
                              #{index + 1}
                            </span>
                            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 sm:text-sm">
                              <input
                                type="checkbox"
                                checked={section.enabled}
                                onChange={(event) =>
                                  updateLandingSection(index, {
                                    enabled: event.target.checked,
                                  })
                                }
                                className="h-4 w-4 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                              />
                              <span>Show this section</span>
                            </label>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Move section ${index + 1} up`}
                              onClick={() => moveLandingSection(index, -1)}
                              disabled={index === 0}
                              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-200/60 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <ChevronUpIcon className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Move section ${index + 1} down`}
                              onClick={() => moveLandingSection(index, 1)}
                              disabled={
                                index ===
                                formData.landingPage.sections.length - 1
                              }
                              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-200/60 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <ChevronDownIcon className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove section ${section.title || index + 1}`}
                              onClick={() => removeLandingSection(index)}
                              className="rounded-lg p-1.5 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3.5 sm:grid-cols-2">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Section type
                            <select
                              value={section.type}
                              onChange={(event) =>
                                updateLandingSection(index, {
                                  type: event.target
                                    .value as LandingSectionType,
                                })
                              }
                              disabled={CORE_LANDING_SECTION_IDS.has(
                                section.id
                              )}
                              title={
                                CORE_LANDING_SECTION_IDS.has(section.id)
                                  ? "Core section type is fixed."
                                  : undefined
                              }
                              className={compactInputCls}
                            >
                              {landingSectionTypes
                                .filter((option) =>
                                  CORE_LANDING_SECTION_IDS.has(section.id)
                                    ? option.value === section.type
                                    : !CORE_LANDING_SECTION_TYPES.has(
                                        option.value
                                      )
                                )
                                .map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                            </select>
                          </label>

                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Eyebrow
                            <input
                              value={section.eyebrow}
                              maxLength={80}
                              onChange={(event) =>
                                updateLandingSection(index, {
                                  eyebrow: event.target.value,
                                })
                              }
                              className={compactInputCls}
                            />
                          </label>

                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Heading
                            <input
                              value={section.title}
                              maxLength={160}
                              onChange={(event) =>
                                updateLandingSection(index, {
                                  title: event.target.value,
                                })
                              }
                              className={compactInputCls}
                            />
                          </label>

                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Image URL (optional)
                            <input
                              value={section.image}
                              maxLength={2048}
                              onChange={(event) =>
                                updateLandingSection(index, {
                                  image: event.target.value,
                                })
                              }
                              className={compactInputCls}
                            />
                          </label>

                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Upload section image
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              disabled={isBusy}
                              onChange={(event) =>
                                handleLandingSectionImageUpload(event, section.id)
                              }
                              className="mt-1 block w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-orange-700 hover:file:bg-orange-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:file:bg-slate-800 dark:file:text-orange-300"
                            />
                            {uploadingLandingImageId === section.id && (
                              <span className="mt-1 block text-[11px] text-orange-600 dark:text-orange-400">
                                Uploading image…
                              </span>
                            )}
                          </label>

                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 sm:col-span-2">
                            Description
                            <textarea
                              value={section.description}
                              maxLength={1000}
                              rows={2}
                              onChange={(event) =>
                                updateLandingSection(index, {
                                  description: event.target.value,
                                })
                              }
                              className={compactInputCls}
                            />
                          </label>

                          {![
                            "catalog",
                            "subcategories",
                            "collections",
                            "top-rated",
                          ].includes(section.type) && (
                            <>
                              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Button label
                                <input
                                  value={section.buttonText}
                                  maxLength={80}
                                  onChange={(event) =>
                                    updateLandingSection(index, {
                                      buttonText: event.target.value,
                                    })
                                  }
                                  className={compactInputCls}
                                />
                              </label>

                              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Button URL
                                <input
                                  value={section.buttonUrl}
                                  maxLength={2048}
                                  onChange={(event) =>
                                    updateLandingSection(index, {
                                      buttonUrl: event.target.value,
                                    })
                                  }
                                  placeholder="/shop or https://example.com"
                                  className={compactInputCls}
                                />
                              </label>
                            </>
                          )}

                          {[
                            "trending",
                            "product-strip",
                            "top-rated",
                          ].includes(section.type) && (
                            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                              Product count
                              <input
                                type="number"
                                min={1}
                                max={24}
                                value={section.productLimit || 4}
                                onChange={(event) =>
                                  updateLandingSection(index, {
                                    productLimit:
                                      Number(event.target.value) || 1,
                                  })
                                }
                                className={compactInputCls}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </SectionBlock>
            )}

            {/* SEO Settings */}
            <SectionBlock
              id="modal-sec-seo"
              icon={<MagnifyingGlassIcon className="h-4 w-4" />}
              title="SEO Settings"
              subtitle="Search engine metadata overrides (optional)."
            >
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="cat-meta-title"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Meta Title
                  </label>
                  <input
                    id="cat-meta-title"
                    type="text"
                    value={formData.metaTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, metaTitle: e.target.value })
                    }
                    className={inputCls}
                    placeholder="SEO title (defaults to category name)"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cat-meta-desc"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Meta Description
                  </label>
                  <textarea
                    id="cat-meta-desc"
                    value={formData.metaDescription}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        metaDescription: e.target.value,
                      })
                    }
                    rows={2}
                    className={inputCls}
                    placeholder="SEO description for search engines"
                  />
                </div>
              </div>
            </SectionBlock>

            {/* Display Settings */}
            <SectionBlock
              id="modal-sec-display"
              icon={<AdjustmentsHorizontalIcon className="h-4 w-4" />}
              title="Display Settings"
              subtitle="Sort order, featured badge, and storefront visibility."
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center">
                <div>
                  <label
                    htmlFor="cat-order"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Order
                  </label>
                  <input
                    id="cat-order"
                    type="number"
                    value={formData.order}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        order: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className={inputCls}
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div className="sm:pt-5">
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/50">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          featured: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 sm:text-sm">
                      Featured
                    </span>
                  </label>
                </div>

                <div className="sm:pt-5">
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/50">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isActive: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 sm:text-sm">
                      Active
                    </span>
                  </label>
                </div>
              </div>
            </SectionBlock>
          </div>

          {/* Mobile Sticky Bottom Bar */}
          <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-slate-200 bg-white/95 p-3.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md disabled:opacity-50"
            >
              {saving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4 stroke-[2.5]" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditCategoryModal;