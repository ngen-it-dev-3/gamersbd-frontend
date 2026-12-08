import Link from "next/link";
import {
  ShoppingBag,
  ArrowRight,
  Plus,
  Tag,
  BarChart3,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import EcommerceMetrics from "../../components/ecommerce/EcommerceMetrics";
import MonthlySalesChart from "../../components/ecommerce/MonthlySalesChart";
import RecentOrders from "../../components/ecommerce/RecentOrders";
import DemographicCard from "../../components/ecommerce/DemographicCard";
import PageMeta from "../../components/common/PageMeta";

/* ---------------------------------------------------------------- */
/* Quick actions                                                     */
/* ---------------------------------------------------------------- */

const QUICK_ACTIONS = [
  { label: "Add product", href: "/admin/products/add", icon: Plus, tone: "from-orange-500 to-red-500" },
  { label: "New category", href: "/admin/categories", icon: Tag, tone: "from-violet-500 to-purple-500" },
  { label: "View orders", href: "/admin/orders", icon: ShoppingBag, tone: "from-blue-500 to-indigo-500" },
  { label: "Reports", href: "/admin/reports", icon: BarChart3, tone: "from-emerald-500 to-teal-500" },
];

/* ---------------------------------------------------------------- */
/* Quick action tile                                                 */
/* ---------------------------------------------------------------- */

const QuickAction: React.FC<(typeof QUICK_ACTIONS)[number]> = ({
  label,
  href,
  icon: Icon,
  tone,
}) => (
  <Link
    href={href}
    className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
  >
    <div
      className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-md`}
    >
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Quick action
      </p>
    </div>
    <ArrowRight className="h-4 w-4 flex-none text-slate-400 transition-transform group-hover:translate-x-1" />
  </Link>
);

/* ---------------------------------------------------------------- */
/* Page                                                              */
/* ---------------------------------------------------------------- */

export default function Home() {
  return (
    <>
      <PageMeta
        title="Dashboard | GamersBD Admin"
        description="Overview of your store's sales, orders, and growth."
      />

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {/* Hero greeting */}
          <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <Sparkles className="h-3.5 w-3.5" />
                Overview
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Welcome back 👋
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Here's how your store is doing today.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <CalendarDays className="h-4 w-4" />
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </div>
          </section>

          {/* Quick actions */}
          <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_ACTIONS.map((a) => (
              <QuickAction key={a.label} {...a} />
            ))}
          </section>

          {/* Main grid */}
          <div className="grid grid-cols-12 gap-4 md:gap-6">
            {/* Left column: metrics + revenue chart */}
            <div className="col-span-12 space-y-4 md:space-y-6 xl:col-span-8">
              <EcommerceMetrics />
              <MonthlySalesChart />
            </div>

            {/* Right column: demographics + top-customers */}
            <div className="col-span-12 space-y-4 md:space-y-6 xl:col-span-4">
              <DemographicCard />
            </div>

            {/* Full-width recent orders */}
            <div className="col-span-12">
              <RecentOrders />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}