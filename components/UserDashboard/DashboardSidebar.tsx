"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  User,
  LayoutDashboard,
  ShoppingBag,
  LogOut,
  Heart,
  ChevronRight,
} from "lucide-react";
import { useUserAuth } from "@/app/contexts/UserAuthContext";

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
  firstName?: string;
  lastName?: string;
}

interface DashboardSidebarProps {
  user: UserData;
}

const DashboardSidebar = ({ user }: DashboardSidebarProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useUserAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
      paths: ["/dashboard"],
    },
    {
      id: "profile",
      label: "My Profile",
      icon: User,
      href: "/dashboard/profile",
      paths: ["/dashboard/profile", "/profile"],
    },
    {
      id: "orders",
      label: "My Orders",
      icon: ShoppingBag,
      href: "/dashboard/orders",
      paths: ["/dashboard/orders", "/orders"],
    },
    {
      id: "wishlist",
      label: "Wishlist",
      icon: Heart,
      href: "/wishlist",
      paths: ["/wishlist"],
    },
  ];

  const isMenuItemActive = (item: (typeof menuItems)[0]) => {
    return item.paths.includes(pathname) || pathname === item.href;
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getFullName = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.name;
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="Toggle dashboard navigation"
        className="fixed left-4 top-4 z-50 rounded-lg bg-purple-600 p-2 text-white shadow-md lg:hidden"
      >
        <LayoutDashboard size={20} />
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#020617]/50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-40 my-3 flex h-[calc(100vh-1.5rem)] w-72 flex-col rounded-2xl border border-[#e2e8f0] bg-[#ffffff] text-[#0f172a] shadow-sm transition-transform duration-300 dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f8fafc] lg:sticky lg:top-3 ${isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
          }`}
      >
        {/* User Profile Section */}
        <div className="border-b border-[#e2e8f0] p-6 dark:border-[#1e293b]">
          <div className="flex flex-col items-center text-center">
            {/* Avatar */}
            <div className="relative mb-4">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 ring-4 ring-purple-500/20">
                {user.avatar ? (
                  <Image
                    src={user.avatar}
                    alt={user.name}
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-white">
                    {getUserInitials()}
                  </span>
                )}
              </div>
              <div className="absolute bottom-0 right-0 h-6 w-6 rounded-full border-2 border-[#ffffff] bg-emerald-500 dark:border-[#0f172a]" />
            </div>

            {/* User Info */}
            <h3 className="text-lg font-semibold text-[#0f172a] dark:text-[#ffffff]">
              {getFullName()}
            </h3>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#94a3b8]">
              {user.email}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium capitalize text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                {user.role}
              </span>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <div className="space-y-1">
            {menuItems.map((item) => {
              const isActive = isMenuItemActive(item);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${isActive
                      ? "border border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-300"
                      : "text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:bg-[#1e293b] dark:hover:text-[#ffffff]"
                    }`}
                >
                  <item.icon
                    size={20}
                    className={
                      isActive
                        ? "text-purple-600 dark:text-purple-400"
                        : "transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400"
                    }
                  />
                  <span className="flex-1 text-sm font-medium">
                    {item.label}
                  </span>
                  {isActive && (
                    <ChevronRight
                      size={16}
                      className="text-purple-600 dark:text-purple-400"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Logout Button */}
        <div className="border-t border-[#e2e8f0] p-4 dark:border-[#1e293b]">
          <button
            type="button"
            onClick={handleLogout}
            className="group flex w-full items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 transition-all duration-200 hover:bg-rose-100 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
          >
            <LogOut
              size={20}
              className="transition-transform duration-300 group-hover:rotate-180"
            />
            <span className="flex-1 text-left text-sm font-medium">Logout</span>
          </button>

          {/* Version info */}
          <p className="mt-4 text-center text-xs text-[#64748b] dark:text-[#64748b]">
            Version 1.0.0 | © 2026 Gamers BD
          </p>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;