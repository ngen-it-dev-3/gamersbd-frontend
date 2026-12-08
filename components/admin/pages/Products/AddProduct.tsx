// pages/Products/AddProduct.tsx
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { uploadImage } from "@/services/imageUpload.service";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ProductVariantsEditor, {
  type ProductVariantForm,
} from "./ProductVariantsEditor";
import {
  XMarkIcon,
  PlusIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon,
  PhotoIcon,
  InformationCircleIcon,
  TagIcon,
  CurrencyDollarIcon,
  FireIcon,
  ChartBarIcon,
  ShoppingBagIcon,
  ScaleIcon,
  ArrowPathIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface Category {
  _id: string;
  name: string;
  description: string | null;
  image: string | null;
  parent: { _id: string; name: string } | string | null;
  level: number;
  createdAt: string;
  __v: number;
}

interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string | null;
  description?: string;
  isPopular?: boolean;
  productCount?: number;
}

interface ApiResponse<T = unknown> {
  success: boolean;
  count: number;
  data: T[];
  message?: string;
}

interface ProductFormData {
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPrice: number;
  currency: string;
  category: string;
  subCategory?: string;
  brand: string;
  mainImage: string;
  images: string[];
  videos: string[];
  stock: number;
  variants: ProductVariantForm[];
  isPerishable: boolean;
  isHygieneProduct: boolean;
  isFinalSale: boolean;
  expiresAt: string;
  warrantyMonths: number;
  availability: "in-stock" | "out-of-stock" | "pre-order" | "coming-soon";
  type: "game" | "toy" | "accessory" | "console" | "board-game" | "card-game";
  platform: string[];
  genre: string[];
  ageRange: { min: number; max: number };
  players: { min: number; max: number };
  publisher: string;
  releaseDate: string;
  features: string[];
  specifications: Record<string, string>;
  weight: number;
  dimensions: { length: number; width: number; height: number; unit: "cm" | "inch" | "mm" };
  offerType: "hot-deal" | "best-deal" | "special-offer" | "flash-sale" | "featured" | "none";
  offerBadge: "Hot" | "Best Deal" | "Special" | "Sale" | "Limited" | "New" | "none";
  offerBadgeColor: "red" | "blue" | "green" | "orange" | "purple" | "yellow";
  offerPriority: number;
  isOnSale: boolean;
  discountPercentage: number;
  saleStartDate: string;
  saleEndDate: string;
  flashSaleQuantity: number;
  flashSaleSold: number;
  isFeatured: boolean;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  sku: string;
  rating: string;
  storageRequired: string;
  isActive: boolean;
  brandName?: string;
}

/* ---------------------------------------------------------------- */
/* Constants                                                         */
/* ---------------------------------------------------------------- */

const PLATFORM_OPTIONS = [
  "PS5", "PS4", "Xbox Series X", "Xbox Series S", "Xbox One",
  "Nintendo Switch", "PC", "Mobile", "VR",
];
const GENRE_OPTIONS = [
  "Action", "Adventure", "RPG", "Strategy", "Racing", "Sports",
  "Shooter", "Fighting", "Puzzle", "Simulation", "Horror", "Open World",
];

const INITIAL_FORM: ProductFormData = {
  name: "",
  description: "",
  shortDescription: "",
  price: 0,
  discountPrice: 0,
  currency: "BDT",
  category: "",
  subCategory: "",
  brand: "",
  mainImage: "",
  images: [],
  videos: [],
  stock: 0,
  variants: [],
  isPerishable: false,
  isHygieneProduct: false,
  isFinalSale: false,
  expiresAt: "",
  warrantyMonths: 0,
  availability: "in-stock",
  type: "game",
  platform: [],
  genre: [],
  ageRange: { min: 3, max: 99 },
  players: { min: 1, max: 1 },
  publisher: "",
  releaseDate: "",
  features: [],
  specifications: {},
  weight: 0,
  dimensions: { length: 0, width: 0, height: 0, unit: "cm" },
  offerType: "none",
  offerBadge: "none",
  offerBadgeColor: "red",
  offerPriority: 5,
  isOnSale: false,
  discountPercentage: 0,
  flashSaleQuantity: 0,
  flashSaleSold: 0,
  saleStartDate: "",
  saleEndDate: "",
  isFeatured: false,
  isActive: true,
  tags: [],
  metaTitle: "",
  metaDescription: "",
  metaKeywords: [],
  sku: "",
  rating: "",
  storageRequired: "",
};

const TABS = [
  { id: "basic", name: "Basic Info", icon: InformationCircleIcon },
  { id: "pricing", name: "Pricing & Stock", icon: CurrencyDollarIcon },
  { id: "media", name: "Media", icon: PhotoIcon },
  { id: "details", name: "Product Details", icon: TagIcon },
  { id: "specs", name: "Specifications", icon: ScaleIcon },
  { id: "offers", name: "Offers & Tags", icon: FireIcon },
  { id: "seo", name: "SEO", icon: ChartBarIcon },
] as const;

/* ---------------------------------------------------------------- */
/* Reusable primitives                                               */
/* ---------------------------------------------------------------- */

const Field: React.FC<{
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ label, htmlFor, required, hint, error, children, className }) => (
  <div className={className}>
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
    >
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    {children}
    {hint && !error && (
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    )}
    {error && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
  </div>
);

const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input
    {...props}
    className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800 ${props.className || ""}`}
  />
);

const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea
    {...props}
    className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800 ${props.className || ""}`}
  />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
  <select
    {...props}
    className={`w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800 ${props.className || ""}`}
  />
);

const Checkbox: React.FC<{
  id: string;
  name: string;
  label: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}> = ({ id, name, label, checked, onChange, disabled }) => (
  <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
    <input
      id={id}
      type="checkbox"
      name={name}
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500 dark:border-slate-600 dark:bg-slate-800"
    />
    {label}
  </label>
);

const SectionCard: React.FC<{
  title: string;
  required?: boolean;
  completed?: boolean;
  children: React.ReactNode;
}> = ({ title, required, completed, children }) => (
  <section
    className={`rounded-2xl border bg-white p-6 shadow-sm dark:bg-slate-900 ${completed
        ? "border-emerald-200 dark:border-emerald-500/30"
        : "border-slate-200 dark:border-slate-800"
      }`}
  >
    <div className="mb-5 flex items-start justify-between gap-3">
      <h2 className="text-base font-semibold text-slate-900 dark:text-white">
        {title}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </h2>
      {completed && (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30">
          <CheckCircleIcon className="h-3 w-3" /> Done
        </span>
      )}
    </div>
    {children}
  </section>
);

const ChipInput: React.FC<{
  items: string[];
  inputValue: string;
  onInputChange: (v: string) => void;
  onAdd: (v: string) => void;
  onRemove: (i: number) => void;
  placeholder?: string;
  accent?: "blue" | "purple" | "slate" | "green";
}> = ({ items, inputValue, onInputChange, onAdd, onRemove, placeholder, accent = "blue" }) => {
  const accentMap = {
    blue: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30",
    purple: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30",
    slate: "bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
  } as const;

  return (
    <div>
      <div className="flex gap-2">
        <TextInput
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAdd(inputValue);
            }
          }}
        />
        <button
          type="button"
          onClick={() => onAdd(inputValue)}
          disabled={!inputValue.trim()}
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-3 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-50"
        >
          <PlusIcon className="h-4 w-4" /> Add
        </button>
      </div>
      {items.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {items.map((item, i) => (
            <span
              key={`${item}-${i}`}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${accentMap[accent]}`}
            >
              {item}
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="rounded p-0.5 hover:bg-white/30"
                aria-label={`Remove ${item}`}
              >
                <XMarkIcon className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------- */
/* Main Component                                                    */
/* ---------------------------------------------------------------- */

export default function AddProduct() {
  const { token } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(false);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<keyof typeof TABS_MAP>("basic");

  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM);
  const [platformInput, setPlatformInput] = useState("");
  const [genreInput, setGenreInput] = useState("");
  const [featureInput, setFeatureInput] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [videoUrlInput, setVideoUrlInput] = useState("");

  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());

  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3200
    );
  }, []);

  /* ------------------ fetch ------------------ */
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API_ROOT_URL}/categories`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data: ApiResponse<Category> = await res.json();
      if (data.success) {
        setCategories(data.data);
        setParentCategories(data.data.filter((c) => c.level === 0 || !c.parent));
      } else setError("Failed to fetch categories");
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    }
  }, [token]);

  const fetchBrands = useCallback(async () => {
    if (!token) return;
    setBrandsLoading(true);
    try {
      const res = await fetch(`${API_ROOT_URL}/brands`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data: ApiResponse<Brand> = await res.json();
      if (data.success) setBrands(data.data);
      else {
        const publicRes = await fetch(`${API_ROOT_URL}/brands?isActive=true`);
        const publicData: ApiResponse<Brand> = await publicRes.json();
        if (publicData.success) setBrands(publicData.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBrandsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      void fetchCategories();
      void fetchBrands();
    }
  }, [token, fetchCategories, fetchBrands]);

  /* ------------------ subcategory sync ------------------ */
  useEffect(() => {
    if (formData.category) {
      const children = categories.filter((cat) => {
        const parentId =
          typeof cat.parent === "string" ? cat.parent : cat.parent?._id;
        return parentId === formData.category;
      });
      setSubCategories(children);
      setFormData((prev) => ({ ...prev, subCategory: "" }));
    } else {
      setSubCategories([]);
    }
  }, [formData.category, categories]);

  /* ------------------ progress ------------------ */
  useEffect(() => {
    const c = new Set<string>();
    if (formData.name && formData.sku && formData.type) c.add("Basic Information");
    if (formData.category) c.add("Category Selection");
    if (formData.brand) c.add("Brand Selection");
    if (formData.price > 0) c.add("Pricing & Stock");
    if (formData.mainImage) c.add("Images");
    if (formData.platform.length > 0) c.add("Platforms & Genres");
    if (formData.features.length > 0) c.add("Features");
    if (formData.publisher) c.add("Brand & Publisher");
    if (formData.ageRange.min > 0) c.add("Age Range & Players");
    if (formData.weight > 0) c.add("Dimensions & Weight");
    if (formData.rating) c.add("Rating");
    if (formData.storageRequired) c.add("Storage");
    if (formData.offerType !== "none") c.add("Offer Settings");
    if (formData.tags.length > 0) c.add("Tags");
    if (formData.metaTitle && formData.metaDescription) c.add("SEO Meta Data");
    setCompletedSections(c);
  }, [formData]);

  const TOTAL_SECTIONS = 14;
  const progressPct = Math.round((completedSections.size / TOTAL_SECTIONS) * 100);

  /* ------------------ handlers ------------------ */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof ProductFormData] as Record<string, unknown>),
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof ProductFormData] as Record<string, unknown>),
          [child]: parseFloat(value) || 0,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: parseFloat(value) || 0 }));
    }
  };

  const addToArray = (
    field: "platform" | "genre" | "features" | "tags" | "metaKeywords",
    value: string
  ) => {
    if (!value.trim()) return;
    setFormData((prev) => ({
      ...prev,
      [field]: [...(prev[field] as string[]), value.trim()],
    }));
    if (field === "platform") setPlatformInput("");
    if (field === "genre") setGenreInput("");
    if (field === "features") setFeatureInput("");
    if (field === "tags") setTagInput("");
    if (field === "metaKeywords") setKeywordInput("");
  };

  const removeFromArray = (field: "images" | "platform" | "genre" | "features" | "tags" | "metaKeywords", index: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (prev[field] as unknown[]).filter((_, i) => i !== index),
    }));
  };

  const handleBrandChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const brandId = e.target.value;
    const selectedBrand = brands.find((b) => b._id === brandId);
    setFormData((prev) => ({
      ...prev,
      brand: brandId,
      brandName: selectedBrand?.name,
    }));
  };

  const handleBack = () => router.push("/admin/all-products");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalidVariant = formData.variants.some(
      (variant) =>
        (!variant.label.trim() &&
          !variant.attributes.some((a) => a.name.trim() && a.value.trim())) ||
        variant.attributes.some((a) => Boolean(a.name.trim()) !== Boolean(a.value.trim()))
    );
    if (invalidVariant) {
      showToast("Each variant needs a label or a complete option name and value.", "error");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const productData = {
        ...formData,
        variants: formData.variants.map((v) => ({
          ...v,
          attributes: v.attributes.filter((a) => a.name.trim() && a.value.trim()),
        })),
        category: formData.subCategory || formData.category,
        subCategory: undefined,
        brandName: undefined,
      };
      const res = await fetch(`${API_ROOT_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create product");
      showToast("Product created successfully!", "success");
      setSuccess(true);
      setTimeout(() => router.push("/admin/all-products"), 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create product";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (id: string) =>
    categories.find((c) => c._id === id)?.name || "";
  const getBrandName = (id: string) => brands.find((b) => b._id === id)?.name || "";

  const selectedBrandLogo = brands.find((b) => b._id === formData.brand)?.logo;

  /* ------------------ render ------------------ */
  return (
    <>
      <PageMeta title="Add Product | GamersBD Admin" description="Add new product" />
      {/* <PageBreadcrumb pageTitle="Add Product" /> */}

      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"
            }`}
          style={{ animation: "toastIn .25s ease-out" }}
        >
          {toast.type === "success" ? (
            <CheckCircleIcon className="h-4 w-4" />
          ) : (
            <XCircleIcon className="h-4 w-4" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => setToast({ show: false, message: "", type: "success" })}
            className="rounded p-0.5 hover:bg-white/10"
            aria-label="Dismiss"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <button
                onClick={handleBack}
                className="mb-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" /> Back to products
              </button>
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <ShoppingBagIcon className="h-3.5 w-3.5" /> New product
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Add Product
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Fill in the details below. Progress saves as you go.
              </p>
            </div>

            {/* Progress card */}
            <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:w-64 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  Progress
                </span>
                <span className="font-semibold text-orange-600 dark:text-orange-400">
                  {completedSections.size}/{TOTAL_SECTIONS}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </header>

          {/* Success banner */}
          {success && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircleIcon className="h-4 w-4" />
              Product created successfully! Redirecting…
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div className="mb-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <XCircleIcon className="mt-0.5 h-4 w-4 flex-none" />
              {error}
            </div>
          )}

          <div className="flex flex-col gap-6 lg:flex-row">
            {/* Sidebar tabs */}
            <aside className="lg:w-64 lg:flex-none">
              <div className="lg:sticky lg:top-24">
                <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
                    {TABS.map((tab) => {
                      const Icon = tab.icon;
                      const tabComplete = tabSections(tab.id).every((s) =>
                        completedSections.has(s)
                      );
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive
                              ? "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30"
                              : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                            }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="whitespace-nowrap lg:whitespace-normal lg:text-left">
                            {tab.name}
                          </span>
                          {tabComplete && (
                            <CheckCircleIcon className="ml-auto hidden h-4 w-4 shrink-0 text-emerald-500 lg:block" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>

            {/* Form */}
            <div className="min-w-0 flex-1">
              <form onSubmit={handleSubmit} className="space-y-6 pb-28">
                {/* ============ BASIC ============ */}
                {activeTab === "basic" && (
                  <>
                    <SectionCard
                      title="Basic Information"
                      required
                      completed={completedSections.has("Basic Information")}
                    >
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="Product Name" htmlFor="name" required className="md:col-span-2">
                          <TextInput
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. God of War Ragnarök"
                            required
                          />
                        </Field>
                        <Field label="SKU" htmlFor="sku" required>
                          <TextInput
                            id="sku"
                            name="sku"
                            value={formData.sku}
                            onChange={handleChange}
                            placeholder="GOW-RAG-PS5"
                            required
                          />
                        </Field>
                        <Field label="Product Type" htmlFor="type">
                          <Select id="type" name="type" value={formData.type} onChange={handleChange}>
                            <option value="game">Game</option>
                            <option value="toy">Toy</option>
                            <option value="accessory">Accessory</option>
                            <option value="console">Console</option>
                            <option value="board-game">Board Game</option>
                            <option value="card-game">Card Game</option>
                          </Select>
                        </Field>
                        <Field label="Short Description" htmlFor="shortDescription" className="md:col-span-2">
                          <TextInput
                            id="shortDescription"
                            name="shortDescription"
                            value={formData.shortDescription}
                            onChange={handleChange}
                            placeholder="Brief tagline (max 200 chars)"
                          />
                        </Field>
                        <Field label="Full Description" htmlFor="description" className="md:col-span-2">
                          <TextArea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={5}
                            placeholder="Describe the product in detail"
                          />
                        </Field>
                      </div>
                    </SectionCard>

                    <SectionCard
                      title="Category"
                      required
                      completed={completedSections.has("Category Selection")}
                    >
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="Parent Category" htmlFor="category" required>
                          <Select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select a parent category</option>
                            {parentCategories.map((c) => (
                              <option key={c._id} value={c._id}>
                                {c.name}
                              </option>
                            ))}
                          </Select>
                        </Field>
                        <Field label="Sub Category" htmlFor="subCategory" hint="Optional">
                          <Select
                            id="subCategory"
                            name="subCategory"
                            value={formData.subCategory}
                            onChange={handleChange}
                            disabled={!formData.category || subCategories.length === 0}
                          >
                            <option value="">Select a subcategory</option>
                            {subCategories.map((s) => (
                              <option key={s._id} value={s._id}>
                                {s.name}
                              </option>
                            ))}
                          </Select>
                        </Field>
                        {(formData.category || formData.subCategory) && (
                          <div className="md:col-span-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm dark:border-blue-500/30 dark:bg-blue-500/10">
                            <span className="font-medium text-blue-800 dark:text-blue-300">
                              Selected:{" "}
                            </span>
                            <span className="text-slate-700 dark:text-slate-200">
                              {getCategoryName(formData.category)}
                              {formData.subCategory && (
                                <> → {getCategoryName(formData.subCategory)}</>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    </SectionCard>

                    <SectionCard
                      title="Brand"
                      required
                      completed={completedSections.has("Brand Selection")}
                    >
                      <Field label="Brand" htmlFor="brand" required>
                        <Select
                          id="brand"
                          name="brand"
                          value={formData.brand}
                          onChange={handleBrandChange}
                          required
                          disabled={brandsLoading}
                        >
                          <option value="">
                            {brandsLoading ? "Loading brands…" : "Select a brand"}
                          </option>
                          {brands.map((b) => (
                            <option key={b._id} value={b._id}>
                              {b.name}
                              {b.isPopular ? " ⭐" : ""}
                              {b.productCount ? ` (${b.productCount})` : ""}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      {formData.brand && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                          {selectedBrandLogo && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={selectedBrandLogo}
                              alt=""
                              className="h-8 w-8 rounded object-contain ring-1 ring-slate-200 dark:ring-slate-700"
                            />
                          )}
                          <span>Selected: <strong>{getBrandName(formData.brand)}</strong></span>
                        </div>
                      )}
                    </SectionCard>
                  </>
                )}

                {/* ============ PRICING ============ */}
                {activeTab === "pricing" && (
                  <SectionCard
                    title="Pricing & Stock"
                    required
                    completed={completedSections.has("Pricing & Stock")}
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <Field label="Regular Price" htmlFor="price" required>
                          <TextInput
                            type="number"
                            id="price"
                            name="price"
                            value={formData.price}
                            onChange={handleNumberChange}
                            min={0}
                            required
                          />
                        </Field>
                        <Field label="Currency" htmlFor="currency">
                          <Select id="currency" name="currency" value={formData.currency} onChange={handleChange}>
                            <option value="BDT">BDT (৳)</option>
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                          </Select>
                        </Field>
                        <Field label="Stock Quantity" htmlFor="stock">
                          <TextInput
                            type="number"
                            id="stock"
                            name="stock"
                            value={formData.stock}
                            onChange={handleNumberChange}
                            min={0}
                          />
                        </Field>
                        <Field label="Availability" htmlFor="availability">
                          <Select
                            id="availability"
                            name="availability"
                            value={formData.availability}
                            onChange={handleChange}
                          >
                            <option value="in-stock">In Stock</option>
                            <option value="out-of-stock">Out of Stock</option>
                            <option value="pre-order">Pre-Order</option>
                            <option value="coming-soon">Coming Soon</option>
                          </Select>
                        </Field>
                        <Field label="Warranty (months)" htmlFor="warrantyMonths">
                          <TextInput
                            type="number"
                            id="warrantyMonths"
                            name="warrantyMonths"
                            value={formData.warrantyMonths}
                            onChange={handleNumberChange}
                            min={0}
                            max={120}
                          />
                        </Field>
                        <Field label="Expiry Date" htmlFor="expiresAt">
                          <TextInput
                            type="date"
                            id="expiresAt"
                            name="expiresAt"
                            value={formData.expiresAt}
                            onChange={handleChange}
                          />
                        </Field>
                      </div>

                      <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                        <Checkbox
                          id="isPerishable"
                          name="isPerishable"
                          label="Perishable product"
                          checked={formData.isPerishable}
                          onChange={handleChange}
                        />
                        <Checkbox
                          id="isHygieneProduct"
                          name="isHygieneProduct"
                          label="Hygiene product"
                          checked={formData.isHygieneProduct}
                          onChange={handleChange}
                        />
                        <Checkbox
                          id="isFinalSale"
                          name="isFinalSale"
                          label="Final sale / non-returnable"
                          checked={formData.isFinalSale}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                        <Checkbox
                          id="isOnSale"
                          name="isOnSale"
                          label="This product is on sale"
                          checked={formData.isOnSale}
                          onChange={handleChange}
                        />
                        {formData.isOnSale && (
                          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                            <Field label="Discount Price" htmlFor="discountPrice">
                              <TextInput
                                type="number"
                                id="discountPrice"
                                name="discountPrice"
                                value={formData.discountPrice}
                                onChange={handleNumberChange}
                                min={0}
                              />
                            </Field>
                            <Field label="Discount %" htmlFor="discountPercentage">
                              <TextInput
                                type="number"
                                id="discountPercentage"
                                name="discountPercentage"
                                value={formData.discountPercentage}
                                onChange={handleNumberChange}
                                min={0}
                                max={100}
                              />
                            </Field>
                            <Field label="Sale Start" htmlFor="saleStartDate">
                              <TextInput
                                type="datetime-local"
                                id="saleStartDate"
                                name="saleStartDate"
                                value={formData.saleStartDate}
                                onChange={handleChange}
                              />
                            </Field>
                            <Field label="Sale End" htmlFor="saleEndDate">
                              <TextInput
                                type="datetime-local"
                                id="saleEndDate"
                                name="saleEndDate"
                                value={formData.saleEndDate}
                                onChange={handleChange}
                              />
                            </Field>
                          </div>
                        )}
                      </div>

                      <ProductVariantsEditor
                        variants={formData.variants}
                        onChange={(variants) =>
                          setFormData((prev) => ({ ...prev, variants }))
                        }
                      />
                    </div>
                  </SectionCard>
                )}

                {/* ============ MEDIA ============ */}
                {activeTab === "media" && (
                  <>
                    <SectionCard
                      title="Images"
                      required
                      completed={completedSections.has("Images")}
                    >
                      <div className="space-y-6">
                        {/* Main image */}
                        <Field label="Main Image" required>
                          <div className="flex flex-col gap-3">
                            <label
                              htmlFor="mainImageUpload"
                              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-center transition hover:border-orange-500 hover:bg-orange-50/40 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-orange-500 dark:hover:bg-orange-500/5"
                            >
                              <PhotoIcon className="h-8 w-8 text-slate-400" />
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                Click to upload main image
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                JPG, PNG, WEBP · max 5 MB
                              </p>
                            </label>
                            <input
                              id="mainImageUpload"
                              type="file"
                              accept="image/jpeg,image/png,image/gif,image/webp"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                if (file.size > 5 * 1024 * 1024)
                                  return showToast("Image size should be less than 5 MB", "error");
                                try {
                                  const url = await uploadImage(file, token || undefined);
                                  setFormData((prev) => ({ ...prev, mainImage: url }));
                                } catch (err) {
                                  showToast(
                                    err instanceof Error ? err.message : "Failed to upload image",
                                    "error"
                                  );
                                }
                              }}
                            />
                            {formData.mainImage && (
                              <div className="relative inline-block w-fit">
                                <div className="h-32 w-32 overflow-hidden rounded-xl border border-slate-200 shadow-sm dark:border-slate-700">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={formData.mainImage}
                                    alt="Main preview"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFormData((prev) => ({ ...prev, mainImage: "" }))
                                  }
                                  className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-lg transition hover:bg-rose-600"
                                  aria-label="Remove main image"
                                >
                                  <XMarkIcon className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </Field>

                        {/* Additional images */}
                        <Field
                          label={`Additional Images (${formData.images.length}/5)`}
                          hint="Optional — shown in the product gallery"
                        >
                          <div className="space-y-3">
                            <label
                              htmlFor="additionalImagesUpload"
                              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${formData.images.length >= 5
                                  ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40"
                                  : "border-slate-300 bg-slate-50/60 hover:border-orange-500 hover:bg-orange-50/40 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-orange-500"
                                }`}
                            >
                              <PhotoIcon className="h-6 w-6 text-slate-400" />
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                {formData.images.length >= 5
                                  ? "Maximum reached"
                                  : "Click to add more images"}
                              </p>
                            </label>
                            <input
                              id="additionalImagesUpload"
                              type="file"
                              accept="image/jpeg,image/png,image/gif,image/webp"
                              multiple
                              className="hidden"
                              disabled={formData.images.length >= 5}
                              onChange={async (e) => {
                                const files = Array.from(e.target.files || []);
                                if (formData.images.length + files.length > 5) {
                                  showToast("Up to 5 additional images allowed", "error");
                                  return;
                                }
                                const urls: string[] = [];
                                for (const f of files) {
                                  if (f.size > 5 * 1024 * 1024) {
                                    showToast(`${f.name} is too large (max 5 MB)`, "error");
                                    continue;
                                  }
                                  try {
                                    urls.push(await uploadImage(f, token || undefined));
                                  } catch (err) {
                                    showToast(
                                      err instanceof Error ? err.message : `Failed to upload ${f.name}`,
                                      "error"
                                    );
                                  }
                                }
                                if (urls.length)
                                  setFormData((prev) => ({
                                    ...prev,
                                    images: [...prev.images, ...urls].slice(0, 5),
                                  }));
                              }}
                            />
                            {formData.images.length > 0 && (
                              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                                {formData.images.map((img, i) => (
                                  <div key={i} className="group relative">
                                    <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={img}
                                        alt={`Preview ${i + 1}`}
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeFromArray("images", i)}
                                      className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white opacity-0 shadow-lg transition group-hover:opacity-100"
                                      aria-label="Remove image"
                                    >
                                      <TrashIcon className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </Field>
                      </div>
                    </SectionCard>

                    <SectionCard title="Product Videos" completed={completedSections.has("Images")}>
                      <Field
                        label="Video URL"
                        htmlFor="productVideoUrl"
                        hint="Must be a secure HTTPS URL (YouTube, Vimeo, or hosted MP4)"
                      >
                        <div className="flex gap-2">
                          <TextInput
                            id="productVideoUrl"
                            type="url"
                            value={videoUrlInput}
                            onChange={(e) => setVideoUrlInput(e.target.value)}
                            placeholder="https://…"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const url = videoUrlInput.trim();
                              if (!/^https:\/\//i.test(url))
                                return showToast("Enter a secure HTTPS video URL", "error");
                              setFormData((prev) => ({
                                ...prev,
                                videos: prev.videos.includes(url)
                                  ? prev.videos
                                  : [...prev.videos, url],
                              }));
                              setVideoUrlInput("");
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-3 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700"
                          >
                            <PlusIcon className="h-4 w-4" /> Add
                          </button>
                        </div>
                      </Field>
                      {formData.videos.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {formData.videos.map((url, i) => (
                            <li
                              key={url}
                              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800"
                            >
                              <a
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="truncate text-blue-600 dark:text-blue-400"
                              >
                                {url}
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  setFormData((p) => ({
                                    ...p,
                                    videos: p.videos.filter((_, idx) => idx !== i),
                                  }))
                                }
                                className="rounded p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                aria-label="Remove video"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </SectionCard>
                  </>
                )}

                {/* ============ DETAILS ============ */}
                {activeTab === "details" && (
                  <>
                    <SectionCard
                      title="Platforms & Genres"
                      completed={completedSections.has("Platforms & Genres")}
                    >
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <Field label="Platforms">
                          <div className="flex gap-2">
                            <Select value={platformInput} onChange={(e) => setPlatformInput(e.target.value)}>
                              <option value="">Select platform</option>
                              {PLATFORM_OPTIONS.map((p) => (
                                <option key={p} value={p}>
                                  {p}
                                </option>
                              ))}
                            </Select>
                            <button
                              type="button"
                              onClick={() => addToArray("platform", platformInput)}
                              disabled={!platformInput}
                              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-3 text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-50"
                            >
                              <PlusIcon className="h-4 w-4" />
                            </button>
                          </div>
                          {formData.platform.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {formData.platform.map((item, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30"
                                >
                                  {item}
                                  <button
                                    type="button"
                                    onClick={() => removeFromArray("platform", i)}
                                    className="rounded p-0.5 hover:bg-white/30"
                                    aria-label={`Remove ${item}`}
                                  >
                                    <XMarkIcon className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </Field>

                        <Field label="Genres">
                          <div className="flex gap-2">
                            <Select value={genreInput} onChange={(e) => setGenreInput(e.target.value)}>
                              <option value="">Select genre</option>
                              {GENRE_OPTIONS.map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </Select>
                            <button
                              type="button"
                              onClick={() => addToArray("genre", genreInput)}
                              disabled={!genreInput}
                              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-3 text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-50"
                            >
                              <PlusIcon className="h-4 w-4" />
                            </button>
                          </div>
                          {formData.genre.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {formData.genre.map((item, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30"
                                >
                                  {item}
                                  <button
                                    type="button"
                                    onClick={() => removeFromArray("genre", i)}
                                    className="rounded p-0.5 hover:bg-white/30"
                                    aria-label={`Remove ${item}`}
                                  >
                                    <XMarkIcon className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </Field>
                      </div>
                    </SectionCard>

                    <SectionCard
                      title="Features"
                      completed={completedSections.has("Features")}
                    >
                      <ChipInput
                        items={formData.features}
                        inputValue={featureInput}
                        onInputChange={setFeatureInput}
                        onAdd={(v) => addToArray("features", v)}
                        onRemove={(i) => removeFromArray("features", i)}
                        placeholder="e.g. 4K 60 FPS support"
                        accent="slate"
                      />
                    </SectionCard>

                    <SectionCard
                      title="Publisher & Release"
                      completed={completedSections.has("Brand & Publisher")}
                    >
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="Publisher" htmlFor="publisher">
                          <TextInput
                            id="publisher"
                            name="publisher"
                            value={formData.publisher}
                            onChange={handleChange}
                            placeholder="e.g. Sony Interactive Entertainment"
                          />
                        </Field>
                        <Field label="Release Date" htmlFor="releaseDate">
                          <TextInput
                            type="datetime-local"
                            id="releaseDate"
                            name="releaseDate"
                            value={formData.releaseDate}
                            onChange={handleChange}
                          />
                        </Field>
                      </div>
                    </SectionCard>

                    <SectionCard
                      title="Age Range & Players"
                      completed={completedSections.has("Age Range & Players")}
                    >
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="Age Range">
                          <div className="flex gap-2">
                            <TextInput
                              type="number"
                              name="ageRange.min"
                              value={formData.ageRange.min}
                              onChange={handleNumberChange}
                              placeholder="Min age"
                              min={0}
                              max={18}
                            />
                            <TextInput
                              type="number"
                              name="ageRange.max"
                              value={formData.ageRange.max}
                              onChange={handleNumberChange}
                              placeholder="Max age"
                              min={3}
                              max={99}
                            />
                          </div>
                        </Field>
                        <Field label="Players">
                          <div className="flex gap-2">
                            <TextInput
                              type="number"
                              name="players.min"
                              value={formData.players.min}
                              onChange={handleNumberChange}
                              placeholder="Min"
                              min={1}
                            />
                            <TextInput
                              type="number"
                              name="players.max"
                              value={formData.players.max}
                              onChange={handleNumberChange}
                              placeholder="Max"
                              min={1}
                            />
                          </div>
                        </Field>
                      </div>
                    </SectionCard>
                  </>
                )}

                {/* ============ SPECS ============ */}
                {activeTab === "specs" && (
                  <>
                    <SectionCard
                      title="Dimensions & Weight"
                      completed={completedSections.has("Dimensions & Weight")}
                    >
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <Field label="Dimensions (L × W × H)">
                          <div className="grid grid-cols-3 gap-2">
                            <TextInput
                              type="number"
                              name="dimensions.length"
                              value={formData.dimensions.length}
                              onChange={handleNumberChange}
                              placeholder="L"
                              step={0.1}
                            />
                            <TextInput
                              type="number"
                              name="dimensions.width"
                              value={formData.dimensions.width}
                              onChange={handleNumberChange}
                              placeholder="W"
                              step={0.1}
                            />
                            <TextInput
                              type="number"
                              name="dimensions.height"
                              value={formData.dimensions.height}
                              onChange={handleNumberChange}
                              placeholder="H"
                              step={0.1}
                            />
                          </div>
                        </Field>
                        <Field label="Unit" htmlFor="dimensions.unit">
                          <Select
                            name="dimensions.unit"
                            value={formData.dimensions.unit}
                            onChange={handleChange}
                          >
                            <option value="cm">Centimeters (cm)</option>
                            <option value="inch">Inches (inch)</option>
                            <option value="mm">Millimeters (mm)</option>
                          </Select>
                        </Field>
                        <Field label="Weight (g)" htmlFor="weight">
                          <TextInput
                            type="number"
                            id="weight"
                            name="weight"
                            value={formData.weight}
                            onChange={handleNumberChange}
                            placeholder="Weight in grams"
                            step={0.1}
                          />
                        </Field>
                      </div>
                    </SectionCard>

                    <SectionCard title="Rating" completed={completedSections.has("Rating")}>
                      <Field label="Rating" htmlFor="rating" hint="e.g. PEGI 16, ESRB M, E10+">
                        <TextInput
                          id="rating"
                          name="rating"
                          value={formData.rating}
                          onChange={handleChange}
                          placeholder="Enter rating"
                        />
                      </Field>
                    </SectionCard>

                    <SectionCard title="Storage" completed={completedSections.has("Storage")}>
                      <Field label="Storage Required" htmlFor="storageRequired">
                        <TextInput
                          id="storageRequired"
                          name="storageRequired"
                          value={formData.storageRequired}
                          onChange={handleChange}
                          placeholder="e.g. 90 GB"
                        />
                      </Field>
                    </SectionCard>
                  </>
                )}

                {/* ============ OFFERS ============ */}
                {activeTab === "offers" && (
                  <>
                    <SectionCard title="Offer Settings" completed={completedSections.has("Offer Settings")}>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="Offer Type" htmlFor="offerType">
                          <Select
                            id="offerType"
                            name="offerType"
                            value={formData.offerType}
                            onChange={handleChange}
                          >
                            <option value="none">None</option>
                            <option value="hot-deal">Hot Deal</option>
                            <option value="best-deal">Best Deal</option>
                            <option value="special-offer">Special Offer</option>
                            <option value="flash-sale">Flash Sale</option>
                            <option value="featured">Featured</option>
                          </Select>
                        </Field>

                        {formData.offerType !== "none" && (
                          <>
                            <Field label="Badge Text" htmlFor="offerBadge">
                              <Select
                                id="offerBadge"
                                name="offerBadge"
                                value={formData.offerBadge}
                                onChange={handleChange}
                              >
                                <option value="none">None</option>
                                <option value="Hot">Hot</option>
                                <option value="Best Deal">Best Deal</option>
                                <option value="Special">Special</option>
                                <option value="Sale">Sale</option>
                                <option value="Limited">Limited</option>
                                <option value="New">New</option>
                              </Select>
                            </Field>
                            <Field label="Badge Color" htmlFor="offerBadgeColor">
                              <Select
                                id="offerBadgeColor"
                                name="offerBadgeColor"
                                value={formData.offerBadgeColor}
                                onChange={handleChange}
                              >
                                <option value="red">Red</option>
                                <option value="blue">Blue</option>
                                <option value="green">Green</option>
                                <option value="orange">Orange</option>
                                <option value="purple">Purple</option>
                                <option value="yellow">Yellow</option>
                              </Select>
                            </Field>
                            <Field label="Priority (1–10)" htmlFor="offerPriority">
                              <TextInput
                                type="number"
                                id="offerPriority"
                                name="offerPriority"
                                value={formData.offerPriority}
                                onChange={handleNumberChange}
                                min={1}
                                max={10}
                              />
                            </Field>

                            {formData.offerType === "flash-sale" && (
                              <div className="md:col-span-2 grid grid-cols-1 gap-4 rounded-xl border border-orange-200 bg-orange-50 p-4 md:grid-cols-2 dark:border-orange-500/30 dark:bg-orange-500/10">
                                <Field label="Flash Sale Quantity" htmlFor="flashSaleQuantity">
                                  <TextInput
                                    type="number"
                                    id="flashSaleQuantity"
                                    name="flashSaleQuantity"
                                    value={formData.flashSaleQuantity}
                                    onChange={handleNumberChange}
                                    min={0}
                                  />
                                </Field>
                                <Field label="Already Sold" htmlFor="flashSaleSold">
                                  <TextInput
                                    type="number"
                                    id="flashSaleSold"
                                    name="flashSaleSold"
                                    value={formData.flashSaleSold}
                                    disabled
                                  />
                                </Field>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </SectionCard>

                    <SectionCard title="Tags" completed={completedSections.has("Tags")}>
                      <ChipInput
                        items={formData.tags.map((t) => `#${t}`)}
                        inputValue={tagInput}
                        onInputChange={setTagInput}
                        onAdd={(v) => addToArray("tags", v)}
                        onRemove={(i) => removeFromArray("tags", i)}
                        placeholder="Add a tag"
                        accent="slate"
                      />
                    </SectionCard>
                  </>
                )}

                {/* ============ SEO ============ */}
                {activeTab === "seo" && (
                  <>
                    <SectionCard title="SEO Meta" completed={completedSections.has("SEO Meta Data")}>
                      <div className="space-y-4">
                        <Field label="Meta Title" htmlFor="metaTitle">
                          <TextInput
                            id="metaTitle"
                            name="metaTitle"
                            value={formData.metaTitle}
                            onChange={handleChange}
                            placeholder="SEO title"
                          />
                        </Field>
                        <Field label="Meta Description" htmlFor="metaDescription">
                          <TextArea
                            id="metaDescription"
                            name="metaDescription"
                            value={formData.metaDescription}
                            onChange={handleChange}
                            rows={3}
                            placeholder="SEO description"
                          />
                        </Field>
                        <Field label="Meta Keywords">
                          <ChipInput
                            items={formData.metaKeywords}
                            inputValue={keywordInput}
                            onInputChange={setKeywordInput}
                            onAdd={(v) => addToArray("metaKeywords", v)}
                            onRemove={(i) => removeFromArray("metaKeywords", i)}
                            placeholder="Add a keyword"
                            accent="green"
                          />
                        </Field>
                      </div>
                    </SectionCard>

                    <SectionCard title="Visibility">
                      <Checkbox
                        id="isFeatured"
                        name="isFeatured"
                        label="Feature this product on homepage"
                        checked={formData.isFeatured}
                        onChange={handleChange}
                      />
                    </SectionCard>
                  </>
                )}

                {/* Sticky footer actions */}
                <div className="pointer-events-none sticky bottom-4 z-20 mt-8">
                  <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
                    <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                      {completedSections.size}/{TOTAL_SECTIONS} sections completed
                    </p>
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleBack}
                        disabled={loading}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <ArrowPathIcon className="h-4 w-4 animate-spin" />
                            Creating…
                          </>
                        ) : (
                          "Create Product"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </>
  );
}

/* ---------------------------------------------------------------- */
/* Static tab → sections map (moved out of component)                */
/* ---------------------------------------------------------------- */

const TABS_MAP = {
  basic: "basic",
  pricing: "pricing",
  media: "media",
  details: "details",
  specs: "specs",
  offers: "offers",
  seo: "seo",
} as const;

const tabSections = (tabId: keyof typeof TABS_MAP): string[] => {
  switch (tabId) {
    case "basic":
      return ["Basic Information", "Category Selection", "Brand Selection"];
    case "pricing":
      return ["Pricing & Stock"];
    case "media":
      return ["Images"];
    case "details":
      return ["Platforms & Genres", "Features", "Brand & Publisher", "Age Range & Players"];
    case "specs":
      return ["Dimensions & Weight", "Rating", "Storage"];
    case "offers":
      return ["Offer Settings", "Tags"];
    case "seo":
      return ["SEO Meta Data"];
    default:
      return [];
  }
};