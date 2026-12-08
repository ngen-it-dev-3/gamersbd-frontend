import React, { useState, useRef } from "react";
import { XMarkIcon, PhotoIcon } from "@heroicons/react/24/outline";
import { uploadImage } from "@/services/imageUpload.service";

interface Category {
  _id: string;
  name: string;
  description: string | null;
  image?: string | null;
  parent: {
    _id: string;
    name: string;
  } | null;
  level: number;
}

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (categoryData: any) => Promise<void>;
  categories: Category[];
}

const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    parent: "",
    level: 0,
    image: "",
    imageAlt: "",
    bannerImage: "",
    icon: "",
    metaTitle: "",
    metaDescription: "",
    order: 0,
    featured: false,
  });
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [bannerPreview, setBannerPreview] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  
  const imageInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPEG, PNG, WEBP, or GIF)');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('Image size must be less than 2MB');
      return;
    }

    if (type === 'image') {
      setUploadingImage(true);
    } else {
      setUploadingBanner(true);
    }

    try {
      const imageUrl = await uploadImage(file);
      if (type === 'image') {
        setImagePreview(imageUrl);
        setFormData((previous) => ({ ...previous, image: imageUrl }));
      } else {
        setBannerPreview(imageUrl);
        setFormData((previous) => ({ ...previous, bannerImage: imageUrl }));
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to upload image');
    } finally {
      if (type === 'image') {
        setUploadingImage(false);
      } else {
        setUploadingBanner(false);
      }
    }
  };

  // Remove image
  const removeImage = (type: 'image' | 'banner') => {
    if (type === 'image') {
      setImagePreview("");
      setFormData({ ...formData, image: "" });
      if (imageInputRef.current) imageInputRef.current.value = "";
    } else {
      setBannerPreview("");
      setFormData({ ...formData, bannerImage: "" });
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const categoryData: any = {
      name: formData.name,
      description: formData.description || null,
      image: formData.image || null,
      imageAlt: formData.imageAlt || null,
      bannerImage: formData.bannerImage || null,
      icon: formData.icon || null,
      metaTitle: formData.metaTitle || null,
      metaDescription: formData.metaDescription || null,
      order: parseInt(formData.order.toString()) || 0,
      featured: formData.featured,
    };

    // Set level based on parent selection
    if (formData.parent) {
      const parentCategory = categories.find(c => c._id === formData.parent);
      categoryData.parent = formData.parent;
      categoryData.level = parentCategory ? parentCategory.level + 1 : 1;
    } else {
      categoryData.level = 0;
    }

    await onSave(categoryData);
    setSaving(false);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      name: "",
      description: "",
      parent: "",
      level: 0,
      image: "",
      imageAlt: "",
      bannerImage: "",
      icon: "",
      metaTitle: "",
      metaDescription: "",
      order: 0,
      featured: false,
    });
    setImagePreview("");
    setBannerPreview("");
    if (imageInputRef.current) imageInputRef.current.value = "";
    if (bannerInputRef.current) bannerInputRef.current.value = "";
    onClose();
  };

  // Get only parent categories (level 0) for selection
  const parentCategories = categories.filter(c => c.level === 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop with blur */}
      <div
        className="fixed inset-0 bg-admin-black/40 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Modal container */}
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          {/* Modal content - made wider for images */}
          <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-admin-white p-6 text-admin-gray-900 shadow-xl transition-all dark:bg-admin-gray-800 dark:text-admin-gray-100">
            {/* Header */}
            <div className="mb-4 flex shrink-0 items-center justify-between border-b border-admin-gray-200 bg-admin-white pb-4 dark:border-admin-gray-700 dark:bg-admin-gray-800">
              <h3 className="text-lg font-semibold text-admin-gray-900 dark:text-admin-white">
                Add New Category
              </h3>
              <button
                onClick={handleClose}
                className="rounded-full p-1 text-admin-gray-400 transition hover:bg-admin-gray-100 hover:text-admin-gray-600 dark:hover:bg-admin-gray-700 dark:hover:text-admin-gray-200"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="min-h-0 flex-1 overflow-y-auto">
              <div className="space-y-4 pb-2">
                {/* Name Field */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition placeholder:text-admin-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white dark:placeholder:text-admin-gray-400"
                    placeholder="Enter category name"
                  />
                </div>

                {/* Description Field */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                    className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition placeholder:text-admin-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white dark:placeholder:text-admin-gray-400"
                    placeholder="Enter category description"
                  />
                </div>

                {/* Category Image Upload */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                    Category Image
                  </label>
                  <div className="mt-1 flex items-center gap-4">
                    {imagePreview ? (
                      <div className="relative">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-24 w-24 rounded-lg border border-admin-gray-200 object-cover dark:border-admin-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage('image')}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-admin-white rounded-full hover:bg-red-600 transition"
                        >
                          <XMarkIcon className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-lg border-2 border-dashed border-admin-gray-300 bg-admin-gray-100 dark:border-admin-gray-600 dark:bg-admin-gray-700">
                        <PhotoIcon className="h-8 w-8 text-admin-gray-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => handleImageUpload(e, 'image')}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="inline-flex cursor-pointer items-center rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-sm font-medium text-admin-gray-700 transition hover:bg-admin-gray-50 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-gray-200 dark:hover:bg-admin-gray-600"
                      >
                        {uploadingImage ? (
                          <>
                            <div className="w-4 h-4 border-2 border-admin-gray-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                            Uploading...
                          </>
                        ) : (
                          'Choose Image'
                        )}
                      </label>
                      <p className="mt-1 text-xs text-admin-gray-500 dark:text-admin-gray-400">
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
                      className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition placeholder:text-admin-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white dark:placeholder:text-admin-gray-400"
                      placeholder="Image alt text (for accessibility)"
                    />
                  </div>
                </div>

                {/* Banner Image Upload */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                    Banner Image (Optional)
                  </label>
                  <div className="mt-1 flex items-center gap-4">
                    {bannerPreview ? (
                      <div className="relative">
                        <img
                          src={bannerPreview}
                          alt="Banner Preview"
                          className="h-20 w-32 rounded-lg border border-admin-gray-200 object-cover dark:border-admin-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage('banner')}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-admin-white rounded-full hover:bg-red-600 transition"
                        >
                          <XMarkIcon className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex h-20 w-32 items-center justify-center rounded-lg border-2 border-dashed border-admin-gray-300 bg-admin-gray-100 dark:border-admin-gray-600 dark:bg-admin-gray-700">
                        <PhotoIcon className="h-6 w-6 text-admin-gray-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        ref={bannerInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => handleImageUpload(e, 'banner')}
                        className="hidden"
                        id="banner-upload"
                      />
                      <label
                        htmlFor="banner-upload"
                        className="inline-flex cursor-pointer items-center rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-sm font-medium text-admin-gray-700 transition hover:bg-admin-gray-50 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-gray-200 dark:hover:bg-admin-gray-600"
                      >
                        {uploadingBanner ? (
                          <>
                            <div className="w-4 h-4 border-2 border-admin-gray-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                            Uploading...
                          </>
                        ) : (
                          'Choose Banner'
                        )}
                      </label>
                      <p className="mt-1 text-xs text-admin-gray-500 dark:text-admin-gray-400">
                        Recommended size: 1200x400px
                      </p>
                    </div>
                  </div>
                </div>

                {/* Icon Field */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                    Icon (Emoji)
                  </label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) =>
                      setFormData({ ...formData, icon: e.target.value })
                    }
                    className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition placeholder:text-admin-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white dark:placeholder:text-admin-gray-400"
                    placeholder="e.g., 🎮, 📱, 💻"
                    maxLength={2}
                  />
                </div>

                {/* Parent Category Field */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                    Parent Category
                  </label>
                  <select
                    value={formData.parent}
                    onChange={(e) => {
                      const parentId = e.target.value;
                      setFormData({ 
                        ...formData, 
                        parent: parentId,
                      });
                    }}
                    className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                  >
                    <option value="">None (Top Level Category)</option>
                    {parentCategories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-admin-gray-500 dark:text-admin-gray-400">
                    Select a parent category to create a sub-category
                  </p>
                </div>

                {/* Level indicator */}
                {formData.parent && (
                  <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                    <p className="text-sm text-blue-700 dark:text-blue-200">
                      This will be a <span className="font-semibold">sub-category</span> of {categories.find(c => c._id === formData.parent)?.name}
                    </p>
                  </div>
                )}

                {/* SEO Fields */}
                <div className="border-t border-admin-gray-200 pt-4 dark:border-admin-gray-700">
                  <h4 className="mb-3 text-sm font-semibold text-admin-gray-900 dark:text-admin-white">SEO Settings (Optional)</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                        Meta Title
                      </label>
                      <input
                        type="text"
                        value={formData.metaTitle}
                        onChange={(e) =>
                          setFormData({ ...formData, metaTitle: e.target.value })
                        }
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition placeholder:text-admin-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white dark:placeholder:text-admin-gray-400"
                        placeholder="SEO title (defaults to category name)"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                        Meta Description
                      </label>
                      <textarea
                        value={formData.metaDescription}
                        onChange={(e) =>
                          setFormData({ ...formData, metaDescription: e.target.value })
                        }
                        rows={2}
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition placeholder:text-admin-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white dark:placeholder:text-admin-gray-400"
                        placeholder="SEO description for search engines"
                      />
                    </div>
                  </div>
                </div>

                {/* Display Settings */}
                <div className="border-t border-admin-gray-200 pt-4 dark:border-admin-gray-700">
                  <h4 className="mb-3 text-sm font-semibold text-admin-gray-900 dark:text-admin-white">Display Settings</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-300">
                        Order
                      </label>
                      <input
                        type="number"
                        value={formData.order}
                        onChange={(e) =>
                          setFormData({ ...formData, order: parseInt(e.target.value) || 0 })
                        }
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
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
                            setFormData({ ...formData, featured: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-admin-gray-300 text-blue-600 focus:ring-blue-500 dark:border-admin-gray-600"
                        />
                        <span className="ml-2 text-sm text-admin-gray-700 dark:text-admin-gray-300">
                          Featured Category
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="sticky bottom-0 mt-6 flex shrink-0 gap-3 border-t border-admin-gray-200 bg-admin-white pt-4 dark:border-admin-gray-700 dark:bg-admin-gray-800">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={saving}
                  className="flex-1 rounded-lg border border-admin-gray-300 px-4 py-2 font-medium text-admin-gray-700 transition hover:bg-admin-gray-50 focus:outline-none focus:ring-2 focus:ring-admin-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-admin-gray-600 dark:text-admin-gray-200 dark:hover:bg-admin-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-green-600 text-admin-white rounded-lg font-medium hover:bg-green-700 transition focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-admin-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    "Create Category"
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

export default AddCategoryModal;