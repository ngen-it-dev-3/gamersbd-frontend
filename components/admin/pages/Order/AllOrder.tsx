import React, { useCallback, useState, useEffect } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "../../context/AuthContext";
import {
  getOrderErrorAction,
  getOrderRequestError,
  ORDER_SESSION_REQUIRED_ERROR,
} from "./orderAccessErrors";
import { 
  Search,  
  Eye,  
  Download, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Truck, 
  Package, 
  AlertCircle,
  RefreshCw,
  DollarSign,
  Users,
  ShoppingBag,
  MapPin,
  CreditCard
} from "lucide-react";

interface Order {
  _id: string;
  orderNumber: string;
  user: {
    name: string;
    email: string;
    phone: string;
  };
  items: Array<{
    product: {
      name: string;
      price: number;
    };
    quantity: number;
    platform: string;
    priceAtTime: number;
  }>;
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  status: string;
  payment: {
    method: string;
    status: string;
    transactionId?: string;
  };
  createdAt: string;
  shippingAddress?: {
    fullName: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
  };
}

interface OrderSummaryStats {
  totalOrders: number;
  byStatus: {
    pending: number;
    processing: number;
    delivered: number;
  };
  totalRevenue: number;
}

const AllOrder = () => {
  const { token: adminToken, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [stats, setStats] = useState<OrderSummaryStats>({
    totalOrders: 0,
    byStatus: { pending: 0, processing: 0, delivered: 0 },
    totalRevenue: 0,
  });

  const fetchOrders = useCallback(async () => {
    if (!adminToken) {
      setError(ORDER_SESSION_REQUIRED_ERROR);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const headers = {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      };
      const [ordersResponse, statsResponse] = await Promise.all([
        fetch(`${API_ROOT_URL}/orders?page=1&limit=100`, { headers }),
        fetch(`${API_ROOT_URL}/orders/stats/summary`, { headers }),
      ]);

      const failedResponse = [ordersResponse, statsResponse].find(
        (response) => response.status === 401 || response.status === 403,
      );
      if (failedResponse) {
        setError(getOrderRequestError(failedResponse.status));
        return;
      }

      if (!ordersResponse.ok) {
        throw new Error(getOrderRequestError(ordersResponse.status));
      }
      if (!statsResponse.ok) {
        throw new Error(getOrderRequestError(statsResponse.status));
      }

      const [ordersData, statsData] = await Promise.all([
        ordersResponse.json(),
        statsResponse.json(),
      ]);
      if (!ordersData.success || !statsData.success) {
        throw new Error(
          ordersData.message ||
            statsData.message ||
            "Failed to load order data",
        );
      }
      setOrders(ordersData.orders || []);
      setFilteredOrders(ordersData.orders || []);
      setStats(statsData.stats);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError(error instanceof Error ? error.message : "Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    if (!authLoading) void fetchOrders();
  }, [authLoading, fetchOrders]);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...orders];

    // Search filter
    if (searchTerm) {
      result = result.filter(order =>
        (order.orderNumber || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter(order => order.status === statusFilter);
    }

    // Sorting
    switch (sortBy) {
      case "newest":
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case "highest":
        result.sort((a, b) => b.total - a.total);
        break;
      case "lowest":
        result.sort((a, b) => a.total - b.total);
        break;
    }

    setFilteredOrders(result);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, sortBy, orders]);

  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; icon: any; label: string }> = {
      pending: { color: "bg-yellow-100 text-yellow-800", icon: Clock, label: "Pending" },
      confirmed: { color: "bg-blue-100 text-blue-800", icon: CheckCircle, label: "Confirmed" },
      processing: { color: "bg-purple-100 text-purple-800", icon: Package, label: "Processing" },
      shipped: { color: "bg-indigo-100 text-indigo-800", icon: Truck, label: "Shipped" },
      in_transit: { color: "bg-cyan-100 text-cyan-800", icon: Truck, label: "In Transit" },
      out_for_delivery: { color: "bg-orange-100 text-orange-800", icon: Truck, label: "Out for Delivery" },
      delivered: { color: "bg-green-100 text-green-800", icon: CheckCircle, label: "Delivered" },
      cancelled: { color: "bg-red-100 text-red-800", icon: XCircle, label: "Cancelled" },
      refunded: { color: "bg-admin-gray-100 text-admin-gray-800", icon: RefreshCw, label: "Refunded" },
      on_hold: { color: "bg-amber-100 text-amber-800", icon: AlertCircle, label: "On Hold" },
    };
    const cfg = config[status] || config.pending;
    const Icon = cfg.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
        <Icon className="w-3 h-3" />
        {cfg.label}
      </span>
    );
  };

  const getPaymentBadge = (status: string) => {
    switch(status) {
      case "completed": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      default: return "bg-admin-gray-100 text-admin-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const downloadInvoice = async (orderId: string) => {
    const token = adminToken;
    if (!token) return;

    try {
      const response = await fetch(
        `${API_ROOT_URL}/orders/${orderId}/invoice`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${orderId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Error downloading invoice:", error);
    }
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-admin-gray-50 to-admin-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-admin-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const errorAction = getOrderErrorAction(error);
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-admin-gray-50 to-admin-gray-100 p-6">
        <div className="bg-admin-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-admin-gray-900 mb-2">
            {errorAction === "sign-in" ? "Authentication Error" : "Unable to Load Orders"}
          </h2>
          <p className="text-admin-gray-600 mb-6">{error}</p>
          <button
            onClick={() => {
              if (errorAction === "sign-in") window.location.href = "/admin/signin";
              else if (errorAction === "dashboard") window.location.href = "/admin";
              else void fetchOrders();
            }}
            className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-admin-white rounded-xl hover:from-orange-700 hover:to-red-700 transition-all"
          >
            {errorAction === "sign-in"
              ? "Go to Login"
              : errorAction === "dashboard"
                ? "Back to Dashboard"
                : "Try Again"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-admin-gray-50 to-admin-gray-100 dark:from-admin-gray-900 dark:to-admin-gray-900">
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-admin-gray-900 dark:text-admin-white mb-2">Order Management</h1>
          <p className="text-admin-gray-600 dark:text-admin-gray-300">Manage and track all customer orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-2xl shadow-sm p-5 border border-admin-gray-100 dark:border-admin-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-admin-gray-500 text-sm mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-admin-gray-900 dark:text-admin-white">{stats.totalOrders}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-2xl shadow-sm p-5 border border-admin-gray-100 dark:border-admin-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-admin-gray-500 text-sm mb-1">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">৳{stats.totalRevenue.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-2xl shadow-sm p-5 border border-admin-gray-100 dark:border-admin-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-admin-gray-500 text-sm mb-1">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.byStatus.pending}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-2xl shadow-sm p-5 border border-admin-gray-100 dark:border-admin-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-admin-gray-500 text-sm mb-1">Processing</p>
                <p className="text-2xl font-bold text-purple-600">{stats.byStatus.processing}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
          <div className="bg-admin-white dark:bg-admin-gray-800 rounded-2xl shadow-sm p-5 border border-admin-gray-100 dark:border-admin-gray-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-admin-gray-500 text-sm mb-1">Delivered</p>
                <p className="text-2xl font-bold text-green-600">{stats.byStatus.delivered}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-admin-white dark:bg-admin-gray-800 rounded-2xl shadow-sm border border-admin-gray-100 dark:border-admin-gray-700 p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-admin-gray-400" />
                <input
                  type="text"
                  placeholder="Search by order #, customer name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-xl bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="in_transit">In Transit</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-admin-gray-300 dark:border-admin-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 bg-admin-white dark:bg-admin-gray-700 text-admin-gray-900 dark:text-admin-white"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-admin-white dark:bg-admin-gray-800 rounded-2xl shadow-sm border border-admin-gray-100 dark:border-admin-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-admin-gray-200">
              <thead className="bg-admin-gray-50 dark:bg-admin-gray-700">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-admin-gray-500 dark:text-admin-gray-300 uppercase tracking-wider">Order #</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-admin-gray-500 dark:text-admin-gray-300 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-admin-gray-500 dark:text-admin-gray-300 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-admin-gray-500 dark:text-admin-gray-300 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-admin-gray-500 dark:text-admin-gray-300 uppercase tracking-wider">Payment</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-admin-gray-500 dark:text-admin-gray-300 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-admin-gray-500 dark:text-admin-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-admin-white dark:bg-admin-gray-800 divide-y divide-admin-gray-200 dark:divide-admin-gray-700">
                {currentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-admin-gray-500">
                      <Package className="w-12 h-12 mx-auto mb-3 text-admin-gray-300" />
                      <p>No orders found</p>
                    </td>
                  </tr>
                ) : (
                  currentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-admin-gray-50 dark:hover:bg-admin-gray-700/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-admin-gray-900 dark:text-admin-white">{order.orderNumber}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-admin-gray-900 dark:text-admin-white">{order.user?.name}</div>
                        <div className="text-sm text-admin-gray-500 dark:text-admin-gray-400">{order.user?.email}</div>
                        <div className="text-xs text-admin-gray-400">{order.user?.phone || 'No phone'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-admin-gray-900 dark:text-admin-white">৳{order.total.toLocaleString()}</div>
                        <div className="text-xs text-admin-gray-500 dark:text-admin-gray-400">
                          {order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} units
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-admin-gray-900 dark:text-admin-white capitalize">
                          {order.payment?.method?.replace(/_/g, " ")}
                        </div>
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${getPaymentBadge(order.payment?.status || 'pending')}`}>
                          {order.payment?.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-admin-gray-500 dark:text-admin-gray-400">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowDetailsModal(true);
                            }}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => downloadInvoice(order._id)}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition"
                            title="Download Invoice"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-admin-gray-200 flex items-center justify-between">
              <div className="text-sm text-admin-gray-500 dark:text-admin-gray-400">
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredOrders.length)} of {filteredOrders.length} orders
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-admin-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-admin-gray-50 transition"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-admin-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-admin-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-admin-gray-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {showDetailsModal && selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-admin-black bg-opacity-50 backdrop-blur-sm" onClick={() => setShowDetailsModal(false)} />
          <div className="relative min-h-screen flex items-center justify-center p-4">
            <div className="relative bg-admin-white dark:bg-admin-gray-800 text-admin-gray-900 dark:text-admin-gray-100 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-admin-white dark:bg-admin-gray-800 border-b border-admin-gray-200 dark:border-admin-gray-700 px-6 py-4 flex justify-between items-center">
                <h3 className="text-xl font-bold text-admin-gray-900 dark:text-admin-white">Order Details - {selectedOrder.orderNumber}</h3>
                <button onClick={() => setShowDetailsModal(false)} className="text-admin-gray-400 hover:text-admin-gray-600 dark:hover:text-admin-gray-200">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-admin-gray-50 dark:bg-admin-gray-700 rounded-xl p-4">
                    <h4 className="font-semibold text-admin-gray-900 dark:text-admin-white mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4" /> Customer Information
                    </h4>
                    <p className="text-sm"><strong>Name:</strong> {selectedOrder.user?.name}</p>
                    <p className="text-sm"><strong>Email:</strong> {selectedOrder.user?.email}</p>
                    <p className="text-sm"><strong>Phone:</strong> {selectedOrder.user?.phone || 'N/A'}</p>
                  </div>
                  <div className="bg-admin-gray-50 dark:bg-admin-gray-700 rounded-xl p-4">
                    <h4 className="font-semibold text-admin-gray-900 dark:text-admin-white mb-3 flex items-center gap-2">
                      <CreditCard className="w-4 h-4" /> Payment Information
                    </h4>
                    <p className="text-sm"><strong>Method:</strong> {selectedOrder.payment?.method?.replace(/_/g, ' ')}</p>
                    <p className="text-sm"><strong>Status:</strong> 
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${getPaymentBadge(selectedOrder.payment?.status || 'pending')}`}>
                        {selectedOrder.payment?.status}
                      </span>
                    </p>
                    {selectedOrder.payment?.transactionId && (
                      <p className="text-sm"><strong>Transaction ID:</strong> {selectedOrder.payment.transactionId}</p>
                    )}
                  </div>
                </div>

                {selectedOrder.shippingAddress && (
                  <div className="bg-admin-gray-50 dark:bg-admin-gray-700 rounded-xl p-4 mb-6">
                    <h4 className="font-semibold text-admin-gray-900 dark:text-admin-white mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> Shipping Address
                    </h4>
                    <p className="text-sm">{selectedOrder.shippingAddress.fullName}</p>
                    <p className="text-sm">{selectedOrder.shippingAddress.addressLine1}</p>
                    <p className="text-sm">{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.postalCode}</p>
                    <p className="text-sm">{selectedOrder.shippingAddress.country}</p>
                    <p className="text-sm">Phone: {selectedOrder.shippingAddress.phone}</p>
                  </div>
                )}

                <h4 className="font-semibold text-admin-gray-900 dark:text-admin-white mb-3">Order Items</h4>
                <div className="border rounded-xl overflow-hidden mb-6">
                  <table className="min-w-full divide-y divide-admin-gray-200">
                    <thead className="bg-admin-gray-50 dark:bg-admin-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-300">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-admin-gray-500 dark:text-admin-gray-300">Platform</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-admin-gray-500 dark:text-admin-gray-300">Quantity</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-admin-gray-500 dark:text-admin-gray-300">Price</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-admin-gray-500 dark:text-admin-gray-300">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-admin-gray-200">
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-3 text-sm">{item.product?.name}</td>
                          <td className="px-4 py-3 text-sm">{item.platform}</td>
                          <td className="px-4 py-3 text-sm text-right">{item.quantity}</td>
                          <td className="px-4 py-3 text-sm text-right">৳{item.priceAtTime.toLocaleString()}</td>
                          <td className="px-4 py-3 text-sm text-right">৳{(item.quantity * item.priceAtTime).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <div className="w-64">
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-admin-gray-600 dark:text-admin-gray-300">Subtotal:</span>
                      <span className="text-sm font-medium">৳{selectedOrder.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-admin-gray-600 dark:text-admin-gray-300">Shipping:</span>
                      <span className="text-sm font-medium">{selectedOrder.shippingCost === 0 ? 'Free' : `৳${selectedOrder.shippingCost.toLocaleString()}`}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-admin-gray-600 dark:text-admin-gray-300">Tax:</span>
                      <span className="text-sm font-medium">৳{selectedOrder.tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-2 border-t border-admin-gray-200 mt-2 pt-2">
                      <span className="font-semibold">Total:</span>
                      <span className="font-bold text-lg text-orange-600">৳{selectedOrder.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllOrder;