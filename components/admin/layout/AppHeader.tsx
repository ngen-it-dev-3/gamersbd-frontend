import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  MoreVertical,
  Search,
  Command,
} from "lucide-react";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";
import { ThemeToggleButton } from "../components/common/ThemeToggleButton";
import NotificationDropdown from "../components/header/NotificationDropdown";
import UserDropdown from "../components/header/UserDropdown";

const AppHeader: React.FC = () => {
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);
  const pathname = usePathname();
  const hideGlobalSearch = pathname === "/admin/all-products";
  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();
  const { user, logout } = useAuth();

  const inputRef = useRef<HTMLInputElement>(null);

  const handleToggle = () => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  };

  const toggleApplicationMenu = () => {
    setApplicationMenuOpen((prev) => !prev);
  };

  const handleLogout = () => {
    logout();
  };

  // ⌘K / Ctrl+K focuses search
  useEffect(() => {
    if (hideGlobalSearch) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [hideGlobalSearch]);

  // Auto-close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setApplicationMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/80 dark:supports-[backdrop-filter]:bg-slate-900/70">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between lg:px-6">
        {/* ── Left: toggle + logo + search ── */}
        <div className="flex w-full items-center gap-2 border-b border-slate-200/80 px-3 py-3 dark:border-slate-800/80 sm:gap-3 lg:w-auto lg:border-b-0 lg:px-0 lg:py-4">
          {/* Sidebar toggle */}
          <button
            type="button"
            onClick={handleToggle}
            aria-label="Toggle Sidebar"
            className="group inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white lg:h-11 lg:w-11"
          >
            {isMobileOpen ? (
              <X className="h-5 w-5" strokeWidth={2} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={2} />
            )}
          </button>

          {/* Mobile logo */}
          <Link
            href="/admin/dashboard"
            className="flex items-center transition-opacity hover:opacity-80 lg:hidden"
          >
            <img
              className="h-8 w-auto dark:hidden"
              src="/images/logo/logo.svg"
              alt="Logo"
              width={120}
              height={32}
            />
            <img
              className="hidden h-8 w-auto dark:block"
              src="/images/logo/logo-dark.svg"
              alt="Logo"
              width={120}
              height={32}
            />
          </Link>

          {/* Desktop search */}
          {!hideGlobalSearch && (
            <div className="ml-2 hidden lg:block">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  // handle search
                }}
                className="relative"
              >
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                  <Search className="h-[18px] w-[18px]" />
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search or type command…"
                  className="h-11 w-[300px] rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-24 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-500 dark:focus:bg-slate-800 xl:w-[420px]"
                />
                <div className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-700 dark:text-slate-400">
                  <Command className="h-3 w-3" />
                  <span>K</span>
                </div>
              </form>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={toggleApplicationMenu}
            aria-label="Toggle Application Menu"
            aria-expanded={isApplicationMenuOpen}
            className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          >
            <MoreVertical className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* ── Right: actions ── */}
        <div
          className={`${isApplicationMenuOpen ? "flex" : "hidden"
            } w-full items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3 dark:border-slate-800/80 lg:flex lg:w-auto lg:justify-end lg:border-t-0 lg:px-0 lg:py-4`}
        >
          {/* Mobile search — visible only when app menu opens */}
          {!hideGlobalSearch && (
            <div className="relative flex-1 lg:hidden">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search…"
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Status pill (desktop) */}
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 xl:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Live
            </span>

            <ThemeToggleButton />
            <NotificationDropdown />
          </div>

          {/* Divider */}
          <div className="hidden h-8 w-px bg-slate-200 dark:bg-slate-700 lg:block" />

          <UserDropdown user={user} onLogout={handleLogout} />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;