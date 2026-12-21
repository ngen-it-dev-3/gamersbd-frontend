"use client";

import { useState, useEffect, useMemo } from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import {
  TrendingUp,
  ShoppingBag,
  BarChart3,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { API_ROOT_URL } from "@/services/apiBase";
import { useTheme } from "../../context/ThemeContext";
import { getNetOrderRevenue } from "../../pages/Order/orderMetrics";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface SalesData {
  months: string[];
  revenue: number[];
  orderCounts: number[];
  totalRevenue: number;
  totalOrders: number;
  averageRevenue: number;
}

type ChartType = "revenue" | "orders";

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const fmtCurrency = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function MonthlySalesChart() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [salesData, setSalesData] = useState<SalesData>({
    months: [],
    revenue: [],
    orderCounts: [],
    totalRevenue: 0,
    totalOrders: 0,
    averageRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<ChartType>("revenue");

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

  /* ------------------ fetch ------------------ */
  const fetchOrders = async () => {
    const token = getAuthToken();
    if (!token) {
      setError("No authentication token found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_ROOT_URL}/orders?page=1&limit=1000`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.status === 401) {
        setError("Session expired. Please login again.");
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch orders");

      const data = await res.json();
      if (data.success) processMonthlyData(data.orders || []);
      else setError(data.message || "Failed to fetch orders");
    } catch (err) {
      console.error(err);
      setError("Failed to load sales data");
    } finally {
      setLoading(false);
    }
  };

  /* ------------------ process ------------------ */
  const processMonthlyData = (orderList: any[]) => {
    const monthlyMap = new Map<string, { revenue: number; orderCount: number }>();

    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = date.toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
      monthlyMap.set(key, { revenue: 0, orderCount: 0 });
    }

    orderList.forEach((order) => {
      const d = new Date(order.createdAt);
      const key = d.toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
      if (monthlyMap.has(key)) {
        const current = monthlyMap.get(key)!;
        monthlyMap.set(key, {
          revenue: current.revenue + getNetOrderRevenue(order),
          orderCount: current.orderCount + 1,
        });
      }
    });

    const months: string[] = [];
    const revenue: number[] = [];
    const orderCounts: number[] = [];
    let totalRevenue = 0;
    let totalOrders = 0;

    monthlyMap.forEach((v, k) => {
      months.push(k);
      revenue.push(v.revenue);
      orderCounts.push(v.orderCount);
      totalRevenue += v.revenue;
      totalOrders += v.orderCount;
    });

    setSalesData({
      months,
      revenue,
      orderCounts,
      totalRevenue,
      totalOrders,
      averageRevenue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    });
  };

  useEffect(() => {
    void fetchOrders();
  }, []);

  /* ------------------ derived KPIs ------------------ */
  const kpis = useMemo(() => {
    const data = chartType === "revenue" ? salesData.revenue : salesData.orderCounts;
    if (!data.length) return { current: 0, best: 0, bestMonth: "—", delta: 0 };

    const current = data[data.length - 1] || 0;
    const previous = data[data.length - 2] || 0;
    const delta = previous > 0 ? ((current - previous) / previous) * 100 : current > 0 ? 100 : 0;

    const best = Math.max(...data);
    const bestMonth = salesData.months[data.indexOf(best)] || "—";

    return { current, best, bestMonth, delta };
  }, [chartType, salesData]);

  /* ------------------ chart options ------------------ */
  const chartOptions: ApexOptions = useMemo(() => {
    const isRevenue = chartType === "revenue";
    const primary = isRevenue ? "#f97316" : "#6366f1"; // orange-500 / indigo-500
    const gradientTo = isRevenue ? "#ef4444" : "#8b5cf6";

    return {
      colors: [primary],
      chart: {
        fontFamily: "Outfit, sans-serif",
        type: "area",
        height: 260,
        toolbar: { show: false },
        zoom: { enabled: false },
        background: "transparent",
      },
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.45,
          opacityTo: 0.05,
          stops: [0, 100],
        },
      },
      dataLabels: { enabled: false },
      stroke: {
        curve: "smooth",
        width: 3,
        colors: [primary],
      },
      xaxis: {
        categories: salesData.months,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
          style: {
            colors: isDark ? "#94a3b8" : "#64748b",
            fontSize: "11px",
            fontFamily: "Outfit, sans-serif",
          },
        },
        tooltip: { enabled: false },
      },
      yaxis: {
        labels: {
          formatter: (val: number) =>
            isRevenue
              ? `৳${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}`
              : val.toString(),
          style: {
            colors: isDark ? "#94a3b8" : "#64748b",
            fontSize: "11px",
            fontFamily: "Outfit, sans-serif",
          },
        },
      },
      grid: {
        borderColor: isDark ? "#334155" : "#e2e8f0",
        strokeDashArray: 4,
        yaxis: { lines: { show: true } },
        xaxis: { lines: { show: false } },
      },
      markers: {
        size: 0,
        colors: [primary],
        strokeColors: isDark ? "#0f172a" : "#ffffff",
        strokeWidth: 2,
        hover: { size: 6 },
      },
      tooltip: {
        theme: isDark ? "dark" : "light",
        y: {
          formatter: (val: number) =>
            isRevenue ? `৳${val.toLocaleString()}` : `${val} orders`,
        },
      },
      legend: { show: false },
    };
  }, [chartType, salesData.months, isDark]);

  const chartSeries = useMemo(
    () => [
      {
        name: chartType === "revenue" ? "Revenue" : "Orders",
        data: chartType === "revenue" ? salesData.revenue : salesData.orderCounts,
      },
    ],
    [chartType, salesData]
  );

  /* ------------------ render: loading ------------------ */
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="h-8 w-40 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="mb-4 grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
        <div className="h-[260px] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  /* ------------------ render: error ------------------ */
  if (error) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Monthly Sales
        </h3>
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-rose-200 bg-rose-50 px-4 py-10 dark:border-rose-500/30 dark:bg-rose-500/10">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20">
            <RefreshCw className="h-6 w-6 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
            {error}
          </p>
          <button
            onClick={() => void fetchOrders()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition hover:bg-rose-700"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  /* ------------------ render: main ------------------ */
  const isEmpty = salesData.months.every((_, i) =>
    chartType === "revenue" ? salesData.revenue[i] === 0 : salesData.orderCounts[i] === 0
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Monthly {chartType === "revenue" ? "Revenue" : "Orders"}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Last 12 months · {chartType === "revenue" ? "BDT" : "count"}
          </p>
        </div>

        {/* Segmented toggle */}
        <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            onClick={() => setChartType("revenue")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${chartType === "revenue"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Revenue
          </button>
          <button
            onClick={() => setChartType("orders")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${chartType === "orders"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Orders
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            This month
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {chartType === "revenue"
              ? fmtCurrency(kpis.current)
              : kpis.current.toLocaleString()}
          </p>
          {kpis.delta !== 0 && (
            <span
              className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${kpis.delta > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
                }`}
            >
              {kpis.delta > 0 ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {Math.abs(kpis.delta).toFixed(1)}% vs last month
            </span>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Average / month
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {chartType === "revenue"
              ? fmtCurrency(salesData.totalRevenue / 12)
              : (salesData.totalOrders / 12).toFixed(1)}
          </p>
          <span className="mt-1 block text-[11px] text-slate-400 dark:text-slate-500">
            Over 12 months
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Best month
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
            {chartType === "revenue" ? fmtCurrency(kpis.best) : kpis.best.toLocaleString()}
          </p>
          <span className="mt-1 block text-[11px] text-slate-400 dark:text-slate-500">
            {kpis.bestMonth}
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="relative">
        {isEmpty ? (
          <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30">
            <BarChart3 className="mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              No {chartType === "revenue" ? "revenue" : "orders"} data yet
            </p>
            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
              Orders will appear here as they come in.
            </p>
          </div>
        ) : (
          <div className="-ml-3">
            <Chart
              options={chartOptions}
              series={chartSeries}
              type="area"
              height={260}
            />
          </div>
        )}
      </div>

      {/* Footer caption */}
      <div className="mt-4 border-t border-slate-100 pt-3 text-center dark:border-slate-800">
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          {chartType === "revenue"
            ? "Monthly revenue in Bangladeshi Taka (BDT)"
            : "Number of orders placed each month"}
        </p>
      </div>
    </div>
  );
}