// pages/Products/Products.tsx
import { useState, useEffect } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import {
  ChevronUpDownIcon,
  DocumentPlusIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { PencilIcon, TrashBinIcon, EyeIcon, PlusIcon } from "../../icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DeleteProductModal from "./DeleteProductModal";

// Product interface based on your API response
interface Product {
  _id: string;
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPrice: number;
  finalPrice: number;
  currency: string;
  mainImage: string;
  images: string[];
  stock: number;
  availability: "in-stock" | "out-of-stock" | "pre-order";
  type: string;
  platform: string[];
  genre: string[];
  brand: string;
  publisher: string;
  releaseDate: string;
  rating: string;
  isFeatured: boolean;
  isActive: boolean;
  isOnSale: boolean;
  discountPercentage: number;
  offerType: string;
  offerBadge: string;
  offerBadgeColor: string;
  sku: string;
  tags: string[];
  views: number;
  soldCount: number;
  createdAt: string;
  updatedAt: string;
  ageRange: {
    min: number;
    max: number;
  };
  players: {
    min: number;
    max: number;
  };
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  weight: number;
  storageRequired: string;
  features: string[];
  specifications: Record<string, any>;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  isDealActive: boolean;
  offerDisplay: {
    type: string;
    badge: string;
    color: string;
    priority: number;
  } | null;
}

interface ProductsResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: Product[];
}

export default function Products() {
  const { token } = useAuth();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage] = useState(10);

  // Sorting
  const [sortField, setSortField] = useState<keyof Product>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // In your Products.tsx
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    productId: null as string | null,
    productName: "",
  });

  // Toast notification
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({
    show: false,
    message: "",
    type: "success",
  });

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 3000);
  };

  // Fetch products
  const fetchProducts = async () => {
    if (!token) {
      setError("No authentication token found");
      setTimeout(() => router.push("/admin/signin"), 3000);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Build query string
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        sortBy: `${sortField}:${sortDirection}`,
      });

      if (search) {
        queryParams.append("search", search);
      }
      if (platformFilter !== "all") {
        queryParams.append("platform", platformFilter);
      }
      if (typeFilter !== "all") {
        queryParams.append("type", typeFilter);
      }
      if (availabilityFilter !== "all") {
        queryParams.append("availability", availabilityFilter);
      }

      const response = await fetch(
        `${API_ROOT_URL}/products?${queryParams.toString()}`,
        {
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data: ProductsResponse = await response.json();
      if (!response.ok) {
        throw new Error(
          data.success === false
            ? (data as any).message
            : "Failed to fetch products",
        );
      }

      setProducts(data.data);
      setTotalPages(data.pages);
      setTotalItems(data.total);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load products";
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [
    token,
    currentPage,
    sortField,
    sortDirection,
    platformFilter,
    typeFilter,
    availabilityFilter,
    search,
  ]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1); // Reset to first page on search
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Handle sort
  const handleSort = (field: keyof Product) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const formatPrice = (price: number | undefined | null, currency: string = "BDT") => {
    const safePrice = Number(price);
    if (!Number.isFinite(safePrice)) return `${currency} 0`;
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(safePrice);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleDeleteClick = (product: Product) => {
    setDeleteModal({
      isOpen: true,
      productId: product._id,
      productName: product.name,
    });
  };
  const confirmDelete = async () => {
    if (!deleteModal.productId) return;

    try {
      const response = await fetch(
        `${API_ROOT_URL}/products/${deleteModal.productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) throw new Error("Failed to delete");

      // Remove from local state
      setProducts(products.filter((p) => p._id !== deleteModal.productId));
      showToast("Product deleted successfully", "success");
      setDeleteModal({ isOpen: false, productId: null, productName: "" });
    } catch (error) {
      showToast("Failed to delete product", "error");
    }
  };
  // Get all unique platforms for filter
  const allPlatforms = [...new Set(products.flatMap((p) => p.platform))];

  // Get all unique types for filter
  const allTypes = [...new Set(products.map((p) => p.type))];

  // Sort Icon Component
  const SortIcon = ({ field }: { field: keyof Product }) => {
    if (sortField !== field) {
      return <ChevronUpDownIcon className="w-4 h-4 ml-1 text-admin-gray-400" />;
    }
    return <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>;
  };
  if (loading && products.length === 0) {
    return (
      <>
        <PageMeta
          title="Products | GamersBD Admin"
          description="Manage products"
        />
        <PageBreadcrumb pageTitle="Products" />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title="Products | GamersBD Admin"
        description="Manage products"
      />
      <PageBreadcrumb pageTitle="Products" />

      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed top-4 right-4 z-[100] p-4 rounded-lg shadow-lg transition-all transform animate-slide-in ${toast.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"
              : "bg-red-50 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
            }`}
        >
          <p className="text-sm font-medium">{toast.message}</p>
        </div>
      )}

      <div className="space-y-6">
        {/* Header with Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-lg shadow-sm border border-admin-gray-200 dark:border-admin-gray-700 p-6">
            <p className="text-sm text-admin-gray-500 dark:text-admin-gray-400">
              Total Products
            </p>
            <p className="text-2xl font-bold text-admin-gray-900 dark:text-admin-white">
              {totalItems}
            </p>
          </div>
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-lg shadow-sm border border-admin-gray-200 dark:border-admin-gray-700 p-6">
            <p className="text-sm text-admin-gray-500 dark:text-admin-gray-400">In Stock</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {products.filter((p) => p.availability === "in-stock").length}
            </p>
          </div>
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-lg shadow-sm border border-admin-gray-200 dark:border-admin-gray-700 p-6">
            <p className="text-sm text-admin-gray-500 dark:text-admin-gray-400">On Sale</p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {products.filter((p) => p.isOnSale).length}
            </p>
          </div>
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-lg shadow-sm border border-admin-gray-200 dark:border-admin-gray-700 p-6">
            <p className="text-sm text-admin-gray-500 dark:text-admin-gray-400">Featured</p>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {products.filter((p) => p.isFeatured).length}
            </p>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="bg-admin-white dark:bg-admin-gray-800 rounded-xl shadow-sm border border-admin-gray-200 dark:border-admin-gray-700 p-4">
          {/* Filter Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 col-span-3">
              <div className="relative flex-[2]">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-admin-gray-400" />
                <input
                  type="text"
                  placeholder="Search all products by name, description, or SKU..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 text-base border border-admin-gray-300 dark:border-admin-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
                />
              </div>
              <div>
                <Link
                  href="/admin/products/add"
                  className="flex items-center justify-center px-4 py-2 text-sm font-medium text-admin-white rounded-lg bg-blue-500 hover:bg-blue-600 whitespace-nowrap"
                >
                  <DocumentPlusIcon className="w-4 h-4 mr-1" /> Add Product
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-admin-white dark:bg-admin-gray-800 rounded-xl shadow-sm border border-admin-gray-200 dark:border-admin-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-admin-gray-50 dark:bg-admin-gray-900/50 border-y border-admin-gray-200 dark:border-admin-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider">
                    Sl
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider">
                    Brand
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider cursor-pointer hover:text-admin-gray-700 dark:hover:text-admin-gray-300"
                    onClick={() => handleSort("price")}
                  >
                    <div className="flex items-center">
                      Price
                      <SortIcon field="price" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider">
                    Platform
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider">
                    Stock
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider cursor-pointer hover:text-admin-gray-700 dark:hover:text-admin-gray-300"
                    onClick={() => handleSort("soldCount")}
                  >
                    <div className="flex items-center">
                      Sold
                      <SortIcon field="soldCount" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th
                    className="px-6 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider cursor-pointer hover:text-admin-gray-700 dark:hover:text-admin-gray-300"
                    onClick={() => handleSort("createdAt")}
                  >
                    <div className="flex items-center">
                      Added
                      <SortIcon field="createdAt" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-admin-gray-500 dark:text-admin-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-gray-200 dark:divide-admin-gray-700">
                {products.length > 0 ? (
                  products.map((product, index) => (
                    <tr
                      key={product._id}
                      className="hover:bg-admin-gray-50 dark:hover:bg-admin-gray-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-center text-admin-gray-600 dark:text-admin-gray-300">{index + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-admin-gray-100 dark:bg-admin-gray-700 overflow-hidden flex-shrink-0">
                            {product.mainImage && (
                              <img
                                src={product.mainImage}
                                alt={product.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.src =
                                    "https://via.placeholder.com/48?text=No+Image";
                                }}
                              />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-admin-gray-900 dark:text-admin-white">
                              {product.name}
                            </div>
                            <div className="text-xs text-admin-gray-500 dark:text-admin-gray-400">
                              SKU: {product.sku}
                            </div>
                            {product.offerDisplay && (
                              <span
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1"
                                style={{
                                  backgroundColor: `${product.offerBadgeColor}20`,
                                  color: product.offerBadgeColor,
                                }}
                              >
                                {product.offerBadge}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-admin-gray-900 dark:text-admin-white">
                          {(product.brand as any)?.name ||
                            product.brand ||
                            "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          {product.isOnSale ? (
                            <>
                              <span className="text-admin-gray-900 dark:text-admin-white font-medium">
                                {formatPrice(
                                  product.finalPrice,
                                  product.currency,
                                )}
                              </span>
                              <span className="text-xs text-admin-gray-500 dark:text-admin-gray-400 line-through ml-2">
                                {formatPrice(product.price, product.currency)}
                              </span>
                              <span className="text-xs text-green-600 dark:text-green-400 block">
                                -{product.discountPercentage}%
                              </span>
                            </>
                          ) : (
                            <span className="text-admin-gray-900 dark:text-admin-white font-medium">
                              {formatPrice(product.price, product.currency)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {product.platform.map((p) => (
                            <span
                              key={p}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          <span
                            className={`font-medium ${product.stock > 10
                                ? "text-green-600 dark:text-green-400"
                                : product.stock > 0
                                  ? "text-yellow-600 dark:text-yellow-400"
                                  : "text-red-600 dark:text-red-400"
                              }`}
                          >
                            {product.stock}
                          </span>
                          <span className="text-xs text-admin-gray-500 dark:text-admin-gray-400 ml-1">
                            units
                          </span>
                        </div>
                        <div className="text-xs text-admin-gray-500 dark:text-admin-gray-400">
                          {product.availability === "in-stock" && "In Stock"}
                          {product.availability === "out-of-stock" &&
                            "Out of Stock"}
                          {product.availability === "pre-order" && "Pre-Order"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-admin-gray-500 dark:text-admin-gray-400">
                        {product.soldCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {product.isFeatured && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                              Featured
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${product.isActive
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-admin-gray-100 text-admin-gray-800 dark:bg-admin-gray-700 dark:text-admin-gray-400"
                              }`}
                          >
                            {product.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-admin-gray-500 dark:text-admin-gray-400">
                        {formatDate(product.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              router.push(`/product/${product._id}`)
                            }
                            className="p-1 text-admin-gray-600 hover:text-admin-gray-800 hover:bg-admin-gray-50 dark:text-admin-gray-400 dark:hover:text-admin-gray-300 dark:hover:bg-admin-gray-700/50 rounded-full transition"
                            title="View product"
                          >
                            <EyeIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() =>
                              router.push(`/admin/edit-product/${product._id}`)
                            }
                            className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-full"
                          >
                            <PencilIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(product)}
                            className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/30 rounded-full transition"
                            title="Delete product"
                          >
                            <TrashBinIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <p className="text-admin-gray-500 dark:text-admin-gray-400 text-sm font-medium">
                          No products found
                        </p>
                        <p className="text-admin-gray-400 dark:text-admin-gray-500 text-xs mt-1">
                          Try adjusting your search or filters
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-admin-gray-200 dark:border-admin-gray-700">
              <div className="text-sm text-admin-gray-500 dark:text-admin-gray-400">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, totalItems)} of{" "}
                {totalItems} products
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="px-4 py-2 text-sm text-admin-gray-700 dark:text-admin-gray-300">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
        {/* Add the Delete Modal at the end of your component, before the closing fragment */}
        <DeleteProductModal
          isOpen={deleteModal.isOpen}
          productName={deleteModal.productName}
          onClose={() =>
            setDeleteModal({ isOpen: false, productId: null, productName: "" })
          }
          onConfirm={confirmDelete}
        />
      </div>
    </>
  );
}
