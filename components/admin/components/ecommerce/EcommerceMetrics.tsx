"use client";

import { useState, useEffect } from "react";
import {
  Users,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
} from "lucide-react";
import { API_ROOT_URL } from "@/services/apiBase";
import { getNetOrderRevenue } from "../../pages/Order/orderMetrics";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface OrderStats {
  totalOrders: number;
  byStatus: {
    pending: number;
    confirmed: number;
    processing: number;
    shipped: number;
    in_transit: number;
    out_for_delivery: number;
    delivered: number;
    cancelled: number;
    refunded: number;
    partially_refunded: number;
    on_hold: number;
  };
  byPayment: {
    paid: number;
    pending: number;
    failed: number;
    refunded: number;
    partially_refunded: number;
  };
  totalRevenue: number;
}

interface DashboardStats {
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  pendingOrders: number;
  deliveredOrders: number;
  customersChange: number;
  ordersChange: number;
  revenueChange: number;
  conversionRate: number;
}

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const fmtCurrency = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const fmtNumber = (n: number) => (n || 0).toLocaleString("en-US");

/* ---------------------------------------------------------------- */
/* Sub-components                                                    */
/* ---------------------------------------------------------------- */

const MetricCard: React.FC<{
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  accent: string;
  delta?: number | null;
  hint?: string;
  loading?: boolean;
}> = ({ label, value, icon, accent, delta, hint, loading }) => {
  const showDelta = typeof delta === "number" && delta !== 0;
  const positive = (delta ?? 0) > 0;
  const DeltaIcon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-20 ${accent}`}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          {loading ? (
            <div className="mt-2 h-7 w-24 animate-pulse rounded-md bg-slate-200 dark:bg-slate-700" />
          ) : (
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </p>
          )}
          {hint && (
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{hint}</p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ${accent} bg-opacity-10`}
        >
          {icon}
        </div>
      </div>

      {showDelta && !loading && (
        <div className="mt-3 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
              positive
                ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30"
                : "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30"
            }`}
          >
            <DeltaIcon className="h-3 w-3" />
            {Math.abs(delta!).toFixed(1)}%
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            vs last month
          </span>
        </div>
      )}
    </div>
  );
};

const SkeletonGrid: React.FC = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
    {Array.from({ length: 4 }).map((_, i) => (
      <div
        key={i}
        className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-7 w-32 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="h-11 w-11 rounded-xl bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="mt-3 h-5 w-24 rounded-full bg-slate-200 dark:bg-slate-700" />
      </div>
    ))}
  </div>
);

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function EcommerceMetrics() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ------------------ auth ------------------ */
  const getAuthToken = () => {
    const sessionToken = sessionStorage.getItem("token");
    if (sessionToken) return sessionToken;
    try {
      const authUserStr = localStorage.getItem("authUser");
      if (authUserStr) {
        const authUser = JSON.parse(authUserStr);
        if (authUser.token) return authUser.token;
      }
    } catch (err) {
      console.error("Error parsing authUser:", err);
    }
    return localStorage.getItem("token");
  };

  /* ------------------ fetchers ------------------ */
  const fetchUsers = async (token: string) => {
    try {
      const res = await fetch(`${API_ROOT_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json();
        return data.data?.length || 0;
      }
      return 0;
    } catch (err) {
      console.error("Error fetching users:", err);
      return 0;
    }
  };

  const fetchOrderStats = async (token: string): Promise<OrderStats | null> => {
    try {
      const res = await fetch(`${API_ROOT_URL}/orders/stats/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data.stats;
      }
      return null;
    } catch (err) {
      console.error("Error fetching order stats:", err);
      return null;
    }
  };

  const fetchAllOrders = async (token: string) => {
    try {
      const res = await fetch(`${API_ROOT_URL}/orders?page=1&limit=1000`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data.orders || [];
      }
      return [];
    } catch (err) {
      console.error("Error fetching orders:", err);
      return [];
    }
  };

  /* ------------------ calculations ------------------ */
  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const getPreviousPeriodData = (orders: any[]) => {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const currentMonthOrders = orders.filter(
      (o) => new Date(o.createdAt) >= currentMonthStart
    );
    const previousMonthOrders = orders.filter(
      (o) =>
        new Date(o.createdAt) >= previousMonthStart &&
        new Date(o.createdAt) <= previousMonthEnd
    );

    const currentRevenue = currentMonthOrders.reduce(
      (s, o) => s + getNetOrderRevenue(o),
      0
    );
    const previousRevenue = previousMonthOrders.reduce(
      (s, o) => s + getNetOrderRevenue(o),
      0
    );

    return {
      currentOrders: currentMonthOrders.length,
      previousOrders: previousMonthOrders.length,
      currentRevenue,
      previousRevenue,
    };
  };

  /* ------------------ main fetch ------------------ */
  const fetchDashboardData = async () => {
    const token = getAuthToken();
    if (!token) {
      setError("No authentication token found");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);

      const [totalCustomers, orderStats, allOrders] = await Promise.all([
        fetchUsers(token),
        fetchOrderStats(token),
        fetchAllOrders(token),
      ]);

      const { currentOrders, previousOrders, currentRevenue, previousRevenue } =
        getPreviousPeriodData(allOrders);

      const ordersChange = calculateChange(currentOrders, previousOrders);
      const revenueChange = calculateChange(currentRevenue, previousRevenue);

      const totalOrders = orderStats?.totalOrders || 0;
      const totalRevenue = orderStats?.totalRevenue || 0;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      setStats({
        totalCustomers,
        totalOrders,
        totalRevenue,
        averageOrderValue,
        pendingOrders: orderStats?.byStatus?.pending || 0,
        deliveredOrders: orderStats?.byStatus?.delivered || 0,
        customersChange: 0,
        ordersChange,
        revenueChange,
        conversionRate:
          totalCustomers > 0 ? (totalOrders / totalCustomers) * 100 : 0,
      });
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboardData();
  }, []);

  /* ------------------ render ------------------ */
  if (loading) return <SkeletonGrid />;

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20">
          <RefreshCw className="h-6 w-6 text-rose-600 dark:text-rose-400" />
        </div>
        <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
          {error}
        </p>
        <button
          onClick={() => void fetchDashboardData()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition hover:bg-rose-700"
        >
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      </div>
    );
  }

  const customersChange = stats?.customersChange ?? 0;
  const ordersChange = stats?.ordersChange ?? 0;
  const revenueChange = stats?.revenueChange ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
      <MetricCard
        label="Total Customers"
        value={fmtNumber(stats?.totalCustomers || 0)}
        delta={customersChange}
        icon={<Users className="h-5 w-5 text-white" />}
        accent="bg-blue-500 text-blue-600"
      />
      <MetricCard
        label="Total Orders"
        value={fmtNumber(stats?.totalOrders || 0)}
        delta={ordersChange}
        icon={<ShoppingBag className="h-5 w-5 text-white" />}
        accent="bg-orange-500 text-orange-600"
      />
      <MetricCard
        label="Total Revenue"
        value={fmtCurrency(stats?.totalRevenue || 0)}
        delta={revenueChange}
        icon={<DollarSign className="h-5 w-5 text-white" />}
        accent="bg-emerald-500 text-emerald-600"
      />
      <MetricCard
        label="Avg. Order Value"
        value={fmtCurrency(stats?.averageOrderValue || 0)}
        icon={<TrendingUp className="h-5 w-5 text-white" />}
        accent="bg-violet-500 text-violet-600"
        hint={
          stats?.conversionRate
            ? `${stats.conversionRate.toFixed(1)}% conversion`
            : undefined
        }
      />
    </div>
  );
}