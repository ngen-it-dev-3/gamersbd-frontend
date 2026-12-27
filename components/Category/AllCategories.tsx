// app/categories/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Gamepad2,
  Monitor,
  Mouse,
  Cpu,
  Armchair,
  Headphones,
  Smartphone,
  Watch,
  Camera,
  Speaker,
  Keyboard,
  Microscope,
  ArrowRight,
  Package,
  TrendingUp,
  Zap,
} from "lucide-react";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";

interface Category {
  _id: string;
  name: string;
  description: string | null;
  image: string | null;
  parent: Category | null;
  level: number;
  isActive: boolean;
  createdAt: string;
  productCount?: number;
  slug?: string;
}

// Icon mapping based on category name
const getCategoryIcon = (categoryName: string): React.ElementType => {
  const name = categoryName.toLowerCase();

  const iconMap: { [key: string]: React.ElementType } = {
    gaming: Gamepad2,
    game: Gamepad2,
    electronics: Monitor,
    monitor: Monitor,
    accessories: Mouse,
    mouse: Mouse,
    components: Cpu,
    cpu: Cpu,
    furniture: Armchair,
    chair: Armchair,
    audio: Headphones,
    headphone: Headphones,
    mobile: Smartphone,
    phone: Smartphone,
    wearables: Watch,
    watch: Watch,
    photography: Camera,
    camera: Camera,
    speakers: Speaker,
    speaker: Speaker,
    keyboards: Keyboard,
    keyboard: Keyboard,
    streaming: Microscope,
    microphone: Microscope,
    sports: TrendingUp,
    "war game": Zap,
    "adventure game": Gamepad2,
    "women gym": TrendingUp,
  };

  for (const [key, icon] of Object.entries(iconMap)) {
    if (name.includes(key)) {
      return icon;
    }
  }

  return Package;
};

// Get color gradient based on category name
const getCategoryColor = (categoryName: string): string => {
  const name = categoryName.toLowerCase();

  const colorMap: { [key: string]: string } = {
    gaming: "from-purple-600 to-pink-600",
    "adventure game": "from-purple-600 to-pink-600",
    "war game": "from-red-600 to-orange-600",
    electronics: "from-blue-600 to-cyan-600",
    accessories: "from-green-600 to-emerald-600",
    components: "from-red-600 to-orange-600",
    furniture: "from-yellow-600 to-amber-600",
    audio: "from-indigo-600 to-purple-600",
    mobile: "from-teal-600 to-cyan-600",
    wearables: "from-rose-600 to-pink-600",
    photography: "from-violet-600 to-purple-600",
    speakers: "from-cyan-600 to-blue-600",
    keyboards: "from-fuchsia-600 to-purple-600",
    streaming: "from-orange-600 to-red-600",
    sports: "from-green-600 to-teal-600",
    "women gym": "from-pink-600 to-rose-600",
  };

  for (const [key, color] of Object.entries(colorMap)) {
    if (name.includes(key)) {
      return color;
    }
  }

  return "from-slate-600 to-slate-800";
};

// Get placeholder image based on category
const getCategoryImage = (
  categoryName: string,
  categoryImage: string | null,
): string => {
  if (categoryImage) return categoryImage;

  const name = categoryName.toLowerCase();
  const imageMap: { [key: string]: string } = {
    gaming: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500",
    "adventure game":
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500",
    "war game":
      "https://images.unsplash.com/photo-1542751110-97427fec2fd0?w=500",
    electronics:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500",
    accessories:
      "https://images.unsplash.com/photo-1618384887929-16ec33a5efc4?w=500",
    components:
      "https://images.unsplash.com/photo-1591488322449-8f3ce659d3df?w=500",
    furniture:
      "https://images.unsplash.com/photo-1611072529272-b0673b789167?w=500",
    audio:
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500",
    mobile:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500",
    wearables:
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500",
    photography:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500",
    speakers:
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500",
    keyboards:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500",
    streaming:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500",
    sports:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500",
  };

  for (const [key, image] of Object.entries(imageMap)) {
    if (name.includes(key)) {
      return image;
    }
  }

  return "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=500";
};

// Get product count
const getProductCount = (categoryId: string): number => {
  return Math.floor(Math.random() * 45) + 5;
};

// Category Card Component
const CategoryCard = ({ category }: { category: Category }) => {
  const Icon = getCategoryIcon(category.name);
  const colorGradient = getCategoryColor(category.name);
  const categoryImage = getCategoryImage(category.name, category.image);
  const productCount = category.productCount || getProductCount(category._id);

  const slug = category.name.toLowerCase().replace(/ /g, "-");

  return (
    <Link
      href={`/category/${slug}?id=${category._id}`}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-purple-400 hover:shadow-xl dark:border-gray-800/70 dark:bg-[#1a1a1a] dark:hover:border-purple-500/50 dark:hover:shadow-2xl"
    >
      {/* Background Image */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] transition-opacity duration-500 group-hover:opacity-15 dark:opacity-10 dark:group-hover:opacity-20">
        <Image
          src={categoryImage}
          alt={category.name}
          fill
          unoptimized
          className="object-cover"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 p-6">
        {/* Icon */}
        <div
          className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r ${colorGradient} shadow-sm transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon className="h-7 w-7 text-white" />
        </div>

        {/* Category Info */}
        <h3 className="mb-2 text-xl font-bold text-slate-900 transition-colors group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400">
          {category.name}
        </h3>

        {/* Level Badge */}
        {category.level === 0 && (
          <div className="mb-3">
            <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
              Main Category
            </span>
          </div>
        )}

        {/* Product Count */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold text-purple-700 dark:text-purple-400">
            {productCount} Products
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-purple-600 dark:text-gray-500 dark:group-hover:text-purple-400" />
        </div>
      </div>

      {/* Hover Overlay */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${colorGradient} opacity-0 transition-opacity duration-500 group-hover:opacity-[0.04] dark:group-hover:opacity-10`}
      />
    </Link>
  );
};

// Sub Category Card (Smaller version for nested categories)
const SubCategoryCard = ({ category }: { category: Category }) => {
  const Icon = getCategoryIcon(category.name);
  const colorGradient = getCategoryColor(category.name);

  return (
    <Link
      href={`/${category.name.toLowerCase().replace(/\s+/g, "")}/${category._id}`}
      className="group rounded-xl border border-slate-200 bg-white p-4 text-center shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-400 hover:bg-purple-50/60 hover:shadow-md dark:border-gray-800/70 dark:bg-[#1a1a1a] dark:hover:border-purple-500/50 dark:hover:bg-purple-600/10"
    >
      <div
        className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r ${colorGradient} shadow-xs transition-transform duration-300 group-hover:scale-110`}
      >
        <Icon className="h-6 w-6 text-white" />
      </div>
      <p className="text-sm font-semibold text-slate-900 transition-colors group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400">
        {category.name}
      </p>
      {category.parent && (
        <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
          {typeof category.parent === "object" ? category.parent.name : ""}
        </p>
      )}
    </Link>
  );
};

// Loading Skeleton
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-[#0A0A0B]">
    <div className="mx-auto max-w-7xl">
      <div className="mb-12 text-center">
        <div className="mx-auto mb-4 h-8 w-32 animate-pulse rounded bg-slate-200 dark:bg-[#1a1a1a]" />
        <div className="mx-auto mb-4 h-12 w-64 animate-pulse rounded bg-slate-200 dark:bg-[#1a1a1a]" />
        <div className="mx-auto h-6 w-96 animate-pulse rounded bg-slate-200 dark:bg-[#1a1a1a]" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-gray-800/50 dark:bg-[#1a1a1a]"
          />
        ))}
      </div>
    </div>
  </div>
);

// Main Component
const AllCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com"}/api/categories`,
      );

      if (response.data.success) {
        const allCategories = response.data.data;
        setCategories(allCategories);

        const parents = allCategories.filter(
          (cat: Category) => cat.level === 0,
        );
        const subs = allCategories.filter((cat: Category) => cat.level === 1);

        setParentCategories(parents);
        setSubCategories(subs);
      } else {
        toast.error("Failed to load categories");
      }
    } catch (error: any) {
      console.error("Failed to fetch categories:", error);
      toast.error(error.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 pt-8 text-slate-900 transition-colors duration-300 dark:bg-[#0A0A0B] dark:text-white">
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#2A2A2A",
            color: "#fff",
            border: "1px solid #3f3f46",
            borderRadius: "12px",
          },
        }}
      />

      <div className="mx-auto max-w-7xl">
        {/* Header / Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/"
              className="font-medium text-slate-600 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
            >
              Home
            </Link>
            <span className="text-slate-400 dark:text-gray-600">/</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              All Categories
            </span>
          </div>
        </div>

        {/* Main Categories Grid */}
        {parentCategories.length > 0 && (
          <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {parentCategories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        )}

        {/* Sub Categories Section */}
        {subCategories.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">
              Sub Categories
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
              {subCategories.map((category) => (
                <SubCategoryCard key={category._id} category={category} />
              ))}
            </div>
          </div>
        )}

        {/* No Categories Message */}
        {categories.length === 0 && !loading && (
          <div className="py-12 text-center">
            <Package className="mx-auto mb-4 h-16 w-16 text-slate-400 dark:text-gray-600" />
            <h3 className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">
              No Categories Found
            </h3>
            <p className="text-slate-600 dark:text-gray-400">
              Categories will appear here once added.
            </p>
          </div>
        )}

        {/* Featured Categories Banner */}
        {categories.length > 0 && (
          <div className="mt-16 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-100/90 via-indigo-100/80 to-purple-100/90 p-8 dark:border-white/10 dark:from-purple-600/20 dark:via-indigo-600/20 dark:to-purple-600/20">
            <div className="text-center">
              <h2 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white">
                Can&apos;t find what you&apos;re looking for?
              </h2>
              <p className="mx-auto mb-6 max-w-xl text-slate-600 dark:text-gray-300">
                Browse our complete collection or contact our support team for
                assistance.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="/shop"
                  className="rounded-lg bg-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-purple-500"
                >
                  Browse All Products
                </Link>
                <Link
                  href="/contact"
                  className="rounded-lg border border-purple-600 bg-white/70 px-6 py-3 text-sm font-semibold text-purple-700 transition-colors hover:bg-purple-600/10 dark:bg-transparent dark:text-purple-300"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllCategories;
