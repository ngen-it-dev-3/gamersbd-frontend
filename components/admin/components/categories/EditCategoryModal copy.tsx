import React, { useState, useEffect, useRef } from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PhotoIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { uploadImage } from "@/services/imageUpload.service";
import {
  categoryLandingPages,
  defaultLandingSections,
  getDefaultLandingSections,
  getLandingVariantForCategory,
} from "@/data/category-landings";
import type { LandingSection, LandingSectionType } from "@/data/category-landings/types";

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

const landingSectionTypes: Array<{ value: LandingSectionType; label: string }> = [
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
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [bannerPreview, setBannerPreview] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalBanner, setOriginalBanner] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const updateLandingSection = (index: number, patch: Partial<LandingSection>) => {
    setFormData((previous) => ({
      ...previous,
      landingPage: {
        ...previous.landingPage,
        sections: previous.landingPage.sections.map((section, sectionIndex) =>
          sectionIndex === index ? { ...section, ...patch } : section,
        ),
      },
    }));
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
          .map((section, sectionIndex) => ({ ...section, order: sectionIndex + 1 })),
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
            (landingVariant ? categoryLandingPages[landingVariant].themeColor : "#e87831"),
          sections: category.landingPage?.sectionsConfigured &&
            (category.landingPage.sections?.length || 0) > 0
            ? category.landingPage.sections?.map((section) => ({ ...section })) || []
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
      setOriginalImage(category.image || null);
      setOriginalBanner(category.bannerImage || null);
    }
  }, [category]);

  // Handle image upload
  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "image" | "banner",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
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

    // Validate file size (max 2MB)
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

  // Remove image
  const removeImage = (type: "image" | "banner") => {
    if (type === "image") {
      setImagePreview("");
      setFormData({ ...formData, image: "" });
      if (imageInputRef.current) imageInputRef.current.value = "";
    } else {
      setBannerPreview("");
      setFormData({ ...formData, bannerImage: "" });
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  };

  // Get available parent categories
  const getAvailableParents = () => {
    if (!category) return [];

    return categories.filter((c) => {
      // Can't be parent to itself
      if (c._id === category._id) return false;

      // Can't set a child category as parent if current is level 1
      if (category.level === 1 && c.level === 1) return false;

      // Can't set a category that is already a child of this category
      if (c.parent?._id === category._id) return false;

      return true;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    // Prepare the updated data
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
      order: parseInt(formData.order.toString()) || 0,
      featured: formData.featured,
      isActive: formData.isActive,
    };

    // Handle parent change
    const currentParentId = category?.parent?._id || "";
    const newParentId = formData.parent;

    console.log("Current parent:", currentParentId);
    console.log("New parent:", newParentId);
    console.log("Current level:", category?.level);

    if (newParentId === "") {
      // Removing parent - make it a top-level category
      updatedData.parent = null;
      updatedData.level = 0;
      console.log("Setting to top-level with level 0");
    } else if (newParentId !== currentParentId) {
      // Adding or changing parent
      updatedData.parent = newParentId;

      // Find the parent category to determine new level
      const parentCategory = categories.find((c) => c._id === newParentId);
      if (parentCategory) {
        updatedData.level = parentCategory.level + 1;
        console.log(
          `Setting as child of ${parentCategory.name} with level ${parentCategory.level + 1}`,
        );
      }
    } else {
      // Parent hasn't changed, keep the same level
      updatedData.level = category?.level;
      console.log("Parent unchanged, keeping level", category?.level);
    }

    console.log("Sending updated data:", updatedData);
    await onSave(updatedData);
    setSaving(false);
  };

  if (!isOpen || !category) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop with blur */}
      <div
        className="fixed inset-0 bg-admin-black/40 dark:bg-admin-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal container */}
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          {/* Modal content - wider for images */}
          <div className="relative bg-admin-white dark:bg-admin-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform transition-all">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-admin-white dark:bg-admin-gray-800 flex items-center justify-between p-6 pb-4 border-b border-admin-gray-200 dark:border-admin-gray-700">
              <h3 className="text-lg font-semibold text-admin-gray-900 dark:text-admin-white">
                Edit Category
              </h3>
              <button
                onClick={onClose}
                className="p-1 text-admin-gray-400 dark:text-admin-gray-500 hover:text-admin-gray-600 dark:hover:text-admin-gray-300 rounded-full hover:bg-admin-gray-100 dark:hover:bg-admin-gray-700 transition"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 pt-4">
              <div className="space-y-4">
                {/* Basic Information Section */}
                <div className="border-b border-admin-gray-200 dark:border-admin-gray-700 pb-4">
                  <h4 className="text-md font-semibold text-admin-gray-900 dark:text-admin-white mb-3">
                    Basic Information
                  </h4>

                  {/* Name Field */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                      Name{" "}
                      <span className="text-red-500 dark:text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                      placeholder="Enter category name"
                    />
                  </div>

                  {/* Description Field */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                      placeholder="Enter category description"
                    />
                  </div>

                  {/* Parent Category Field */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                      Parent Category
                    </label>
                    <select
                      value={formData.parent}
                      onChange={(e) =>
                        setFormData({ ...formData, parent: e.target.value })
                      }
                      className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                    >
                      <option value="" className="dark:bg-admin-gray-700">
                        None (Top Level)
                      </option>
                      {getAvailableParents().map((cat) => (
                        <option
                          key={cat._id}
                          value={cat._id}
                          className="dark:bg-admin-gray-700"
                        >
                          {cat.name} {cat.level === 0 ? "(Parent)" : "(Child)"}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-admin-gray-500 dark:text-admin-gray-400 mt-1">
                      Leave empty to make this a top-level category
                    </p>

                    {/* Level preview */}
                    {formData.parent ? (
                      <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                          This will become a{" "}
                          <span className="font-semibold">sub-category</span> of{" "}
                          {
                            categories.find((c) => c._id === formData.parent)
                              ?.name
                          }
                        </p>
                      </div>
                    ) : (
                      <div className="mt-2 p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                        <p className="text-xs text-purple-700 dark:text-purple-300">
                          This will become a{" "}
                          <span className="font-semibold">
                            top-level category
                          </span>{" "}
                          with level 0
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Images Section */}
                <div className="border-b border-admin-gray-200 dark:border-admin-gray-700 pb-4">
                  <h4 className="text-md font-semibold text-admin-gray-900 dark:text-admin-white mb-3">
                    Images & Icons
                  </h4>

                  {/* Category Image */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                      Category Image
                    </label>
                    <div className="mt-1 flex items-center gap-4">
                      {imagePreview ? (
                        <div className="relative">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-24 h-24 object-cover rounded-lg border border-admin-gray-200 dark:border-admin-gray-600"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage("image")}
                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-admin-white rounded-full hover:bg-red-600 transition"
                          >
                            <XMarkIcon className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-24 h-24 bg-admin-gray-100 dark:bg-admin-gray-700 rounded-lg border-2 border-dashed border-admin-gray-300 dark:border-admin-gray-600 flex items-center justify-center">
                          <PhotoIcon className="w-8 h-8 text-admin-gray-400 dark:text-admin-gray-500" />
                        </div>
                      )}
                      <div className="flex-1">
                        <input
                          ref={imageInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={(e) => handleImageUpload(e, "image")}
                          className="hidden"
                          id="edit-image-upload"
                        />
                        <label
                          htmlFor="edit-image-upload"
                          className="inline-flex items-center px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 bg-admin-white dark:bg-admin-gray-700 hover:bg-admin-gray-50 dark:hover:bg-admin-gray-600 cursor-pointer transition"
                        >
                          {uploadingImage ? (
                            <>
                              <div className="w-4 h-4 border-2 border-admin-gray-600 dark:border-admin-gray-300 border-t-transparent rounded-full animate-spin mr-2"></div>
                              Uploading...
                            </>
                          ) : (
                            "Change Image"
                          )}
                        </label>
                        <p className="text-xs text-admin-gray-500 dark:text-admin-gray-400 mt-1">
                          Max 2MB. JPG, PNG, WEBP, GIF
                        </p>
                      </div>
                    </div>
                    <div className="mt-2">
                      <input
                        type="text"
                        value={formData.imageAlt}
                        onChange={(e) =>
                          setFormData({ ...formData, imageAlt: e.target.value })
                        }
                        className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                        placeholder="Image alt text (for accessibility)"
                      />
                    </div>
                  </div>

                  {/* Banner Image */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                      Banner Image (Optional)
                    </label>
                    <div className="mt-1 flex items-center gap-4">
                      {bannerPreview ? (
                        <div className="relative">
                          <img
                            src={bannerPreview}
                            alt="Banner Preview"
                            className="w-32 h-20 object-cover rounded-lg border border-admin-gray-200 dark:border-admin-gray-600"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage("banner")}
                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-admin-white rounded-full hover:bg-red-600 transition"
                          >
                            <XMarkIcon className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-32 h-20 bg-admin-gray-100 dark:bg-admin-gray-700 rounded-lg border-2 border-dashed border-admin-gray-300 dark:border-admin-gray-600 flex items-center justify-center">
                          <PhotoIcon className="w-6 h-6 text-admin-gray-400 dark:text-admin-gray-500" />
                        </div>
                      )}
                      <div className="flex-1">
                        <input
                          ref={bannerInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={(e) => handleImageUpload(e, "banner")}
                          className="hidden"
                          id="edit-banner-upload"
                        />
                        <label
                          htmlFor="edit-banner-upload"
                          className="inline-flex items-center px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 bg-admin-white dark:bg-admin-gray-700 hover:bg-admin-gray-50 dark:hover:bg-admin-gray-600 cursor-pointer transition"
                        >
                          {uploadingBanner ? (
                            <>
                              <div className="w-4 h-4 border-2 border-admin-gray-600 dark:border-admin-gray-300 border-t-transparent rounded-full animate-spin mr-2"></div>
                              Uploading...
                            </>
                          ) : (
                            "Change Banner"
                          )}
                        </label>
                        <p className="text-xs text-admin-gray-500 dark:text-admin-gray-400 mt-1">
                          Recommended size: 1200x400px
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Icon Field */}
                  <div>
                    <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                      Icon (Emoji)
                    </label>
                    <input
                      type="text"
                      value={formData.icon}
                      onChange={(e) =>
                        setFormData({ ...formData, icon: e.target.value })
                      }
                      className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                      placeholder="e.g., 🎮, 📱, 💻"
                      maxLength={2}
                    />
                  </div>
                </div>

                {category.level === 0 && (
                  <div className="border-b border-admin-gray-200 dark:border-admin-gray-700 pb-4">
                    <h4 className="text-md font-semibold text-admin-gray-900 dark:text-admin-white mb-1">
                      Storefront Landing Page
                    </h4>
                    <p className="mb-3 text-xs text-admin-gray-500 dark:text-admin-gray-400">
                      These fields control the matching Gaming, Sports, Kids, or
                      Fitness landing page. Leave a field blank to use its default.
                    </p>
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="landing-theme-color"
                          className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300"
                        >
                          Landing page base color
                        </label>
                        <div className="flex items-center gap-3">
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
                            className="h-10 w-14 cursor-pointer rounded border border-admin-gray-300 bg-transparent p-1 dark:border-admin-gray-600"
                          />
                          <span className="font-mono text-sm uppercase text-admin-gray-600 dark:text-admin-gray-300">
                            {formData.landingPage.themeColor || "#e87831"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-admin-gray-500 dark:text-admin-gray-400">
                          This color updates the landing page accents, panels, and hero background.
                        </p>
                      </div>
                      {[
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
                        {
                          key: "guideEyebrow",
                          label: "Guide eyebrow",
                          maxLength: 80,
                        },
                        { key: "guideTitle", label: "Guide title", maxLength: 160 },
                        {
                          key: "guideDescription",
                          label: "Guide description",
                          maxLength: 500,
                          multiline: true,
                        },
                      ].map((field) => (
                        <div key={field.key}>
                          <label
                            htmlFor={`landing-${field.key}`}
                            className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300"
                          >
                            {field.label}
                          </label>
                          {field.multiline ? (
                            <textarea
                              id={`landing-${field.key}`}
                              value={
                                formData.landingPage[
                                  field.key as LandingCopyField
                                ]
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
                              className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                            />
                          ) : (
                            <input
                              id={`landing-${field.key}`}
                              value={
                                formData.landingPage[
                                  field.key as LandingCopyField
                                ]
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
                              className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 border-t border-admin-gray-200 pt-4 dark:border-admin-gray-700">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <h5 className="text-sm font-semibold text-admin-gray-900 dark:text-admin-white">
                            Landing page sections
                          </h5>
                          <p className="text-xs text-admin-gray-500 dark:text-admin-gray-400">
                            Edit, hide, reorder, or add sections. Up to 20 sections per landing page.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={addLandingSection}
                          disabled={formData.landingPage.sections.length >= 20}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          <PlusIcon className="h-4 w-4" />
                          Add section
                        </button>
                      </div>
                      <div className="space-y-3">
                        {formData.landingPage.sections.map((section, index) => (
                          <div
                            key={section.id}
                            className="rounded-lg border border-admin-gray-200 p-3 dark:border-admin-gray-700"
                          >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <label className="flex items-center gap-2 text-sm font-medium text-admin-gray-800 dark:text-admin-gray-200">
                                <input
                                  type="checkbox"
                                  checked={section.enabled}
                                  onChange={(event) => updateLandingSection(index, { enabled: event.target.checked })}
                                  className="h-4 w-4 rounded border-admin-gray-300 text-blue-600"
                                />
                                Show this section
                              </label>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`Move section ${index + 1} up`}
                                  onClick={() => moveLandingSection(index, -1)}
                                  disabled={index === 0}
                                  className="rounded p-1 text-admin-gray-600 hover:bg-admin-gray-100 disabled:opacity-40 dark:text-admin-gray-300 dark:hover:bg-admin-gray-700"
                                >
                                  <ChevronUpIcon className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Move section ${index + 1} down`}
                                  onClick={() => moveLandingSection(index, 1)}
                                  disabled={index === formData.landingPage.sections.length - 1}
                                  className="rounded p-1 text-admin-gray-600 hover:bg-admin-gray-100 disabled:opacity-40 dark:text-admin-gray-300 dark:hover:bg-admin-gray-700"
                                >
                                  <ChevronDownIcon className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Remove section ${section.title || index + 1}`}
                                  onClick={() => removeLandingSection(index)}
                                  className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300">
                                Section type
                                <select
                                  value={section.type}
                                  onChange={(event) => updateLandingSection(index, { type: event.target.value as LandingSectionType })}
                                  disabled={CORE_LANDING_SECTION_IDS.has(section.id)}
                                  title={CORE_LANDING_SECTION_IDS.has(section.id) ? "Core section type is fixed." : undefined}
                                  className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                >
                                  {landingSectionTypes
                                    .filter((option) =>
                                      CORE_LANDING_SECTION_IDS.has(section.id)
                                        ? option.value === section.type
                                        : !CORE_LANDING_SECTION_TYPES.has(option.value),
                                    )
                                    .map((option) => (
                                    <option key={option.value} value={option.value}>{option.label}</option>
                                    ))}
                                </select>
                              </label>
                              <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300">
                                Eyebrow
                                <input
                                  value={section.eyebrow}
                                  maxLength={80}
                                  onChange={(event) => updateLandingSection(index, { eyebrow: event.target.value })}
                                  className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                />
                              </label>
                              <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300">
                                Heading
                                <input
                                  value={section.title}
                                  maxLength={160}
                                  onChange={(event) => updateLandingSection(index, { title: event.target.value })}
                                  className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                />
                              </label>
                              <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300">
                                Image URL (optional)
                                <input
                                  value={section.image}
                                  maxLength={2048}
                                  onChange={(event) => updateLandingSection(index, { image: event.target.value })}
                                  className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                />
                              </label>
                              <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300 sm:col-span-2">
                                Description
                                <textarea
                                  value={section.description}
                                  maxLength={1000}
                                  rows={2}
                                  onChange={(event) => updateLandingSection(index, { description: event.target.value })}
                                  className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                />
                              </label>
                              {section.type !== "catalog" && section.type !== "subcategories" && section.type !== "collections" && section.type !== "top-rated" && (
                                <>
                                  <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300">
                                    Button label
                                    <input
                                      value={section.buttonText}
                                      maxLength={80}
                                      onChange={(event) => updateLandingSection(index, { buttonText: event.target.value })}
                                      className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                    />
                                  </label>
                                  <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300">
                                    Button URL
                                    <input
                                      value={section.buttonUrl}
                                      maxLength={2048}
                                      onChange={(event) => updateLandingSection(index, { buttonUrl: event.target.value })}
                                      placeholder="/shop or https://example.com"
                                      className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                    />
                                  </label>
                                </>
                              )}
                              {["trending", "product-strip", "top-rated"].includes(section.type) && (
                                <label className="text-xs font-medium text-admin-gray-700 dark:text-admin-gray-300">
                                  Product count
                                  <input
                                    type="number"
                                    min={1}
                                    max={24}
                                    value={section.productLimit || 4}
                                    onChange={(event) => updateLandingSection(index, { productLimit: Number(event.target.value) || 1 })}
                                    className="mt-1 w-full rounded-lg border border-admin-gray-300 bg-admin-white px-2 py-2 text-sm text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                                  />
                                </label>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SEO Settings Section */}
                <div className="border-b border-admin-gray-200 dark:border-admin-gray-700 pb-4">
                  <h4 className="text-md font-semibold text-admin-gray-900 dark:text-admin-white mb-3">
                    SEO Settings (Optional)
                  </h4>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                        Meta Title
                      </label>
                      <input
                        type="text"
                        value={formData.metaTitle}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            metaTitle: e.target.value,
                          })
                        }
                        className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                        placeholder="SEO title (defaults to category name)"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                        Meta Description
                      </label>
                      <textarea
                        value={formData.metaDescription}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            metaDescription: e.target.value,
                          })
                        }
                        rows={2}
                        className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                        placeholder="SEO description for search engines"
                      />
                    </div>
                  </div>
                </div>

                {/* Display Settings Section */}
                <div className="pb-2">
                  <h4 className="text-md font-semibold text-admin-gray-900 dark:text-admin-white mb-3">
                    Display Settings
                  </h4>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300 mb-1">
                        Order
                      </label>
                      <input
                        type="number"
                        value={formData.order}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            order: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full text-admin-black px-3 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                        placeholder="0"
                        min="0"
                      />
                    </div>

                    <div className="flex items-center mt-6">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.featured}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              featured: e.target.checked,
                            })
                          }
                          className="w-4 h-4 text-blue-600 border-admin-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-admin-gray-700 dark:text-admin-gray-300">
                          Featured Category
                        </span>
                      </label>
                    </div>

                    <div className="flex items-center">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              isActive: e.target.checked,
                            })
                          }
                          className="w-4 h-4 text-green-600 border-admin-gray-300 rounded focus:ring-green-500"
                        />
                        <span className="ml-2 text-sm text-admin-gray-700 dark:text-admin-gray-300">
                          Active (Visible on site)
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex gap-3 mt-6 pt-4 border-t border-admin-gray-200 dark:border-admin-gray-700 sticky bottom-0 bg-admin-white dark:bg-admin-gray-800">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="flex-1 px-4 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg text-admin-gray-700 dark:text-admin-gray-300 font-medium hover:bg-admin-gray-50 dark:hover:bg-admin-gray-700 transition focus:outline-none focus:ring-2 focus:ring-admin-gray-200 dark:focus:ring-admin-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-admin-white rounded-lg font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-admin-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-admin-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditCategoryModal;
