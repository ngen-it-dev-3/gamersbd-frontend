// app/categories/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
  Loader2,
  Package,
  TrendingUp,
  Zap,
  ChevronRight,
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
  slug: string;
  subcategories?: Category[];
}

// Icon mapping based on category name
const getCategoryIcon = (categoryName: string): React.ElementType => {
  const name = categoryName.toLowerCase();
  
  const iconMap: { [key: string]: React.ElementType } = {
    gaming: Gamepad2,
    game: Gamepad2,
    "adventure game": Gamepad2,
    "war game": Zap,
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
  };
  
  for (const [key, icon] of Object.entries(iconMap)) {
    if (name.includes(key)) {
      return icon;
    }
  }
  
  return Package;
};

// Get color gradient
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
  };
  
  for (const [key, color] of Object.entries(colorMap)) {
    if (name.includes(key)) {
      return color;
    }
  }
  
  return "from-gray-600 to-gray-800";
};

// Category Card Component
const CategoryCard = ({ category }: { category: Category }) => {
  const Icon = getCategoryIcon(category.name);
  const colorGradient = getCategoryColor(category.name);
  const hasSubcategories = category.subcategories && category.subcategories.length > 0;
  
  return (
    <Link
      href={`/category/${category.slug}`}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-500 hover:border-purple-500/50 hover:shadow-2xl dark:border-gray-800/50 dark:bg-[#1a1a1a]"
    >
      <div className="relative p-6 z-10">
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${colorGradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
        
        <h3 className="mb-2 text-xl font-bold text-slate-900 transition-colors group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400">
          {category.name}
        </h3>
        <p className="mb-3 line-clamp-2 text-sm text-slate-600 dark:text-gray-400">
          {category.description || `Explore our collection of ${category.name.toLowerCase()} products.`}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-xs text-purple-700 dark:text-purple-400">
            {hasSubcategories ? `${category.subcategories?.length} Subcategories` : 'View Products'}
          </span>
          <ArrowRight className="h-4 w-4 text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-purple-600 dark:text-gray-500 dark:group-hover:text-purple-400" />
        </div>
      </div>
      
      <div className={`absolute inset-0 bg-gradient-to-r ${colorGradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
    </Link>
  );
};

// Loading Skeleton
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-[#0A0A0B]">
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <div className="mx-auto mb-4 h-8 w-32 animate-pulse rounded bg-slate-200 dark:bg-[#1a1a1a]"></div>
        <div className="mx-auto mb-4 h-12 w-64 animate-pulse rounded bg-slate-200 dark:bg-[#1a1a1a]"></div>
        <div className="mx-auto h-6 w-96 animate-pulse rounded bg-slate-200 dark:bg-[#1a1a1a]"></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-gray-800/50 dark:bg-[#1a1a1a]"></div>
        ))}
      </div>
    </div>
  </div>
);

// Main Component
const AllCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://gamersbd-api.onrender.com';
      
      // Fetch all categories
      const response = await axios.get(`${API_URL}/api/categories/tree`);
      
      if (response.data.success) {
        setCategories(response.data.data);
      } else {
        toast.error('Failed to load categories');
      }
    } catch (error: any) {
      console.error('Failed to fetch categories:', error);
      toast.error(error.response?.data?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  // Get only top-level categories (level 0)
  const topLevelCategories = categories.filter(cat => cat.level === 0);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 transition-colors duration-300 dark:bg-[#0A0A0B] dark:text-white">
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
      
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm mb-6">
          <Link href="/" className="text-slate-600 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400">
            Home
          </Link>
          <ChevronRight className="h-4 w-4 text-slate-400 dark:text-gray-600" />
          <span className="text-purple-700 dark:text-purple-400">Categories</span>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="mb-4 text-4xl font-bold text-slate-900 md:text-5xl dark:text-white">
            Shop by Category
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-gray-400">
            Explore our wide range of products across different categories.
            Find exactly what you're looking for.
          </p>
        </div>

        {/* Categories Grid */}
        {topLevelCategories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {topLevelCategories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="mx-auto mb-4 h-16 w-16 text-slate-400 dark:text-gray-600" />
            <h3 className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">No Categories Found</h3>
            <p className="text-slate-600 dark:text-gray-400">Categories will appear here once added.</p>
          </div>
        )}

        {/* Stats Section */}
        {topLevelCategories.length > 0 && (
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-gray-800/50 dark:bg-[#1a1a1a]">
              <p className="text-3xl font-bold text-purple-400">{topLevelCategories.length}</p>
              <p className="mt-1 text-slate-600 dark:text-gray-400">Main Categories</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-gray-800/50 dark:bg-[#1a1a1a]">
              <p className="text-3xl font-bold text-purple-400">
                {categories.reduce((acc, cat) => acc + (cat.subcategories?.length || 0), 0)}
              </p>
              <p className="mt-1 text-slate-600 dark:text-gray-400">Subcategories</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-gray-800/50 dark:bg-[#1a1a1a]">
              <p className="text-3xl font-bold text-purple-400">24/7</p>
              <p className="mt-1 text-slate-600 dark:text-gray-400">Support</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-gray-800/50 dark:bg-[#1a1a1a]">
              <p className="text-3xl font-bold text-purple-400">100%</p>
              <p className="mt-1 text-slate-600 dark:text-gray-400">Secure</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllCategories;