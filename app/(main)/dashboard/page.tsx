// app/(dashboard)/dashboard/page.tsx
"use client";
import {
  Package,
  CheckCircle,
  Clock,
} from "lucide-react";
import { useUserAuth } from "../../contexts/UserAuthContext";
import { useOrder } from "../../contexts/OrderContext";
import { useEffect, useMemo } from "react";

export default function DashboardPage() {
  const { user } = useUserAuth();
  const { orders, getMyOrders } = useOrder();

  useEffect(() => {
    void getMyOrders();
    // The context currently exposes getMyOrders as a new function per render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(
    () => ({
      total: orders.length,
      delivered: orders.filter((order) => order.status === "delivered").length,
      open: orders.filter((order) =>
        [
          "pending",
          "confirmed",
          "processing",
          "shipped",
          "in_transit",
          "out_for_delivery",
        ].includes(order.status),
      ).length,
    }),
    [orders],
  );

  const displayName = user?.firstName || user?.name?.split(" ")[0] || "Gamer";

  return (
    <div className="px-4 py-4 text-[#0f172a] transition-colors duration-300 dark:text-[#f8fafc] sm:px-6">
      {/* Welcome Header */}
      <div className="mb-8 mt-3 rounded-2xl border border-[#e2e8f0] bg-gradient-to-r from-purple-500/15 via-indigo-500/10 to-purple-500/15 p-6 shadow-sm dark:border-[#1e293b] dark:from-purple-600/20 dark:via-indigo-600/20 dark:to-purple-600/20">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] dark:text-[#ffffff] md:text-3xl">
              Welcome back, {displayName}!
            </h1>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#94a3b8]">
              Ready to level up your gaming experience?
            </p>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff]/90 px-4 py-3 text-center shadow-xs dark:border-[#334155] dark:bg-[#020617]/60">
            <p className="text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
              Total orders
            </p>
            <p className="text-lg font-bold text-[#0f172a] dark:text-[#ffffff]">
              {stats.total}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-4 shadow-sm transition-all duration-300 hover:border-purple-500/50 dark:border-[#1e293b] dark:bg-[#0f172a]">
          <div className="mb-2 flex items-center justify-between">
            <Package className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            <span className="text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
              All orders
            </span>
          </div>
          <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
            {stats.total}
          </p>
          <p className="mt-0.5 text-xs text-[#64748b] dark:text-[#94a3b8]">
            Orders placed
          </p>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-4 shadow-sm transition-all duration-300 hover:border-purple-500/50 dark:border-[#1e293b] dark:bg-[#0f172a]">
          <div className="mb-2 flex items-center justify-between">
            <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
              Delivered
            </span>
          </div>
          <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
            {stats.delivered}
          </p>
          <p className="mt-0.5 text-xs text-[#64748b] dark:text-[#94a3b8]">
            Delivered orders
          </p>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-4 shadow-sm transition-all duration-300 hover:border-purple-500/50 dark:border-[#1e293b] dark:bg-[#0f172a]">
          <div className="mb-2 flex items-center justify-between">
            <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            <span className="text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
              In progress
            </span>
          </div>
          <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
            {stats.open}
          </p>
          <p className="mt-0.5 text-xs text-[#64748b] dark:text-[#94a3b8]">
            Active orders
          </p>
        </div>
      </div>
    </div>
  );
}