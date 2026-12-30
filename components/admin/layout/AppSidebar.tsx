import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChevronDownIcon, HorizontaLDots, UserCircleIcon } from "../icons";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";
import { canAccessAdminPath } from "../auth/adminAccess";
import SidebarWidget from "./SidebarWidget";
import {
  CogIcon,
  DocumentTextIcon,
  HomeIcon,
  ShoppingBagIcon,
  SquaresPlusIcon,
  MegaphoneIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  { icon: <HomeIcon />, name: "Dashboard", path: "/admin/dashboard" },
  {
    name: "Products & Categories",
    icon: <SquaresPlusIcon />,
    path: "/admin/products",
    subItems: [
      { name: "Categories", path: "/admin/categories", pro: false },
      { name: "Brands", path: "/admin/all-brands", pro: false },
      { name: "All Products", path: "/admin/all-products", pro: false },
      { name: "Add Product", path: "/admin/products/add", pro: false },
    ],
  },
  {
    name: "Order Management",
    icon: <ShoppingBagIcon />,
    path: "/admin/orders",
    subItems: [
      { name: "All Orders", path: "/admin/all-orders", pro: false },
      { name: "Pending Orders", path: "/admin/orders/pendings", pro: false },
      { name: "Delivered Orders", path: "/admin/orders/delivered", pro: false },
      { name: "Cancelled / Returns", path: "/admin/orders/cancel", pro: false },
      { name: "Returns & Warranty", path: "/admin/after-sales", pro: false },
      { name: "Track Order", path: "/admin/orders/track", pro: false },
    ],
  },
  {
    name: "User Management",
    icon: <UserCircleIcon />,
    path: "/admin/users",
    subItems: [
      { name: "All Users", path: "/admin/users", pro: false },
      { name: "User Roles", path: "/admin/roles", pro: false },
      { name: "My Profile", path: "/admin/profile", pro: false },
    ],
  },
  {
    name: "Marketing & Promotions",
    icon: <MegaphoneIcon />,
    path: "/admin/coupons",
    subItems: [
      { name: "Coupons / Vouchers", path: "/admin/coupons", pro: false },
      { name: "Offer Campaigns", path: "/admin/promotions", pro: false, new: true },
      { name: "Marketing Automation", path: "/admin/marketing-automation", pro: false, new: true },
    ],
  },
  {
    name: "CMS & Pages",
    icon: <DocumentTextIcon />,
    path: "/admin/cms",
    subItems: [
      { name: "Website Pages", path: "/admin/cms/pages", pro: false },
      { name: "Blog Posts", path: "/admin/all-blogs", pro: false },
      { name: "FAQ", path: "/admin/faq", pro: false },
      {
        name: "Category Landing Pages",
        path: "/admin/category-landings",
        pro: false,
      },
      { name: "Contacts Messages", path: "/admin/contacts", pro: false },
      { name: "Home Page", path: "/admin/home-settings", pro: false },
    ],
  },
  { name: "Settings", icon: <CogIcon />, path: "/admin/site-settings" },
  {
    name: "Activity Audit",
    icon: <ClipboardDocumentListIcon />,
    path: "/admin/audit-logs",
  },
];

const othersItems: NavItem[] = [];

/* ─────────────── Match helper ─────────────── */

/**
 * Smart active matcher:
 * - Exact match always wins
 * - Parent segments match children (e.g. /admin/orders matches /admin/orders/pendings)
 * - Handles dynamic routes (/admin/orders/edit/123)
 */
function matchesPath(currentPath: string, targetPath: string): boolean {
  if (!currentPath || !targetPath) return false;
  if (currentPath === targetPath) return true;
  // child route: targetPath is a parent
  if (currentPath.startsWith(targetPath + "/")) return true;
  return false;
}

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { user } = useAuth();
  const pathname = usePathname();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => matchesPath(pathname, path),
    [pathname],
  );

  const isAnyChildActive = useCallback(
    (subItems?: { path: string }[]) =>
      subItems?.some((item) => matchesPath(pathname, item.path)) ?? false,
    [pathname],
  );

  /* Auto-open the submenu that contains the active route */
  useEffect(() => {
    let matched = false;
    (["main", "others"] as const).forEach((menuType) => {
      const items = menuType === "main" ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          const hasActiveChild = nav.subItems.some((sub) =>
            matchesPath(pathname, sub.path),
          );
          if (hasActiveChild) {
            setOpenSubmenu({ type: menuType, index });
            matched = true;
          }
        }
      });
    });
    if (!matched) setOpenSubmenu(null);
  }, [pathname]);

  /* Keep submenu heights synced (and refresh when window resizes) */
  useEffect(() => {
    if (openSubmenu === null) return;
    const key = `${openSubmenu.type}-${openSubmenu.index}`;
    const el = subMenuRefs.current[key];
    if (!el) return;

    const update = () => {
      setSubMenuHeight((prev) =>
        prev[key] === el.scrollHeight
          ? prev
          : { ...prev, [key]: el.scrollHeight },
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [openSubmenu, pathname, isExpanded, isHovered, isMobileOpen]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prev) =>
      prev && prev.type === menuType && prev.index === index
        ? null
        : { type: menuType, index },
    );
  };

  /* Desktop expanded OR hover-expanded. Mobile drawer also counts. */
  const visualExpanded = isExpanded || isHovered || isMobileOpen;

  /* Hover only on desktop to avoid clobbering mobile state */
  const handleMouseEnter = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024 && !isExpanded) {
      setIsHovered(true);
    }
  };
  const handleMouseLeave = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      setIsHovered(false);
    }
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "others") => {
    const visibleItems = items
      .map((nav, index) => ({
        nav,
        index,
        subItems: nav.subItems?.filter((item) =>
          canAccessAdminPath(user?.role, item.path, user?.permissions),
        ),
      }))
      .filter(
        ({ nav, subItems }) =>
          (nav.path &&
            canAccessAdminPath(user?.role, nav.path, user?.permissions)) ||
          Boolean(subItems?.length),
      );

    return (
      <ul className="flex flex-col gap-1">
        {visibleItems.map(({ nav, index, subItems }) => {
          const visibleNav = subItems ? { ...nav, subItems } : nav;
          const isOpen =
            openSubmenu?.type === menuType && openSubmenu?.index === index;
          const childActive = isAnyChildActive(visibleNav.subItems);
          const singleActive =
            !!visibleNav.path && !visibleNav.subItems && isActive(visibleNav.path);
          const parentHighlighted = childActive || singleActive;

          return (
            <li key={nav.name}>
              {visibleNav.subItems ? (
                <button
                  type="button"
                  onClick={() => handleSubmenuToggle(index, menuType)}
                  aria-expanded={isOpen}
                  aria-current={childActive ? "page" : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${parentHighlighted
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
                    } ${!visualExpanded ? "lg:justify-center" : ""}`}
                  title={!visualExpanded ? visibleNav.name : undefined}
                >
                  {parentHighlighted && (
                    <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-500" />
                  )}
                  <span
                    className={`flex h-5 w-5 flex-shrink-0 items-center justify-center transition-colors ${parentHighlighted
                      ? "text-brand-600 dark:text-brand-400"
                      : "text-slate-500 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300"
                      } [&>svg]:h-5 [&>svg]:w-5`}
                  >
                    {visibleNav.icon}
                  </span>
                  {visualExpanded && (
                    <>
                      <span className="truncate text-left">{visibleNav.name}</span>
                      <ChevronDownIcon
                        className={`ml-auto h-4 w-4 flex-shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                          } ${parentHighlighted
                            ? "text-brand-500"
                            : "text-slate-400 dark:text-slate-500"
                          }`}
                      />
                    </>
                  )}
                </button>
              ) : (
                visibleNav.path && (
                  <Link
                    href={visibleNav.path}
                    title={!visualExpanded ? visibleNav.name : undefined}
                    aria-current={singleActive ? "page" : undefined}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${singleActive
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
                      } ${!visualExpanded ? "lg:justify-center" : ""}`}
                  >
                    {singleActive && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-500" />
                    )}
                    <span
                      className={`flex h-5 w-5 flex-shrink-0 items-center justify-center transition-colors ${singleActive
                        ? "text-brand-600 dark:text-brand-400"
                        : "text-slate-500 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300"
                        } [&>svg]:h-5 [&>svg]:w-5`}
                    >
                      {visibleNav.icon}
                    </span>
                    {visualExpanded && (
                      <span className="truncate">{visibleNav.name}</span>
                    )}
                  </Link>
                )
              )}

              {visibleNav.subItems && visualExpanded && (
                <div
                  ref={(el) => {
                    subMenuRefs.current[`${menuType}-${index}`] = el;
                  }}
                  className="overflow-hidden transition-[height] duration-300 ease-in-out"
                  style={{
                    height: isOpen
                      ? `${subMenuHeight[`${menuType}-${index}`] || 0}px`
                      : "0px",
                  }}
                >
                  <ul className="relative ml-6 mt-1 space-y-0.5 border-l border-slate-200 pl-3 dark:border-slate-700">
                    {visibleNav.subItems.map((subItem) => {
                      const active = isActive(subItem.path);
                      return (
                        <li key={subItem.name}>
                          <Link
                            href={subItem.path}
                            aria-current={active ? "page" : undefined}
                            className={`group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${active
                              ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                              : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
                              }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span
                                className={`h-1 w-1 flex-shrink-0 rounded-full transition-colors ${active
                                  ? "bg-brand-500"
                                  : "bg-slate-300 group-hover:bg-slate-400 dark:bg-slate-600 dark:group-hover:bg-slate-500"
                                  }`}
                              />
                              <span className="truncate">{subItem.name}</span>
                            </span>
                            {(subItem.new || subItem.pro) && (
                              <span className="flex flex-shrink-0 items-center gap-1">
                                {subItem.new && (
                                  <span
                                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${active
                                      ? "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
                                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                      }`}
                                  >
                                    new
                                  </span>
                                )}
                                {subItem.pro && (
                                  <span
                                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${active
                                      ? "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
                                      : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                                      }`}
                                  >
                                    pro
                                  </span>
                                )}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <aside
      className={`fixed left-0 top-0 z-50 mt-16 flex h-screen flex-col border-r border-slate-200 bg-white text-slate-900 transition-all duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 lg:mt-0 ${isExpanded || isMobileOpen
        ? "w-[290px]"
        : isHovered
          ? "w-[290px]"
          : "w-[90px]"
        } ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Logo */}
      <div
        className={`flex flex-shrink-0 items-center py-6 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          } px-4`}
      >
        <Link
          href="/admin/dashboard"
          className="flex items-center transition-opacity hover:opacity-90"
        >
          {visualExpanded ? (
            <>
              <img
                src="/images/logo-black.png"
                alt="Logo"
                width={150}
                height={40}
                className="block h-auto max-h-10 w-auto dark:hidden"
              />
              <img
                src="/images/logo-white.png"
                alt="Logo"
                width={150}
                height={40}
                className="hidden h-auto max-h-10 w-auto dark:block"
              />
            </>
          ) : (
            <>
              <img
                src="/images/logo-black.png"
                alt="Logo"
                width={36}
                height={36}
                className="block h-9 w-9 object-contain dark:hidden"
              />
              <img
                src="/images/logo-white.png"
                alt="Logo"
                width={36}
                height={36}
                className="hidden h-9 w-9 object-contain dark:block"
              />
            </>
          )}
        </Link>

      </div>

      {/* Nav */}
      <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-3 pb-4">
        <nav className="flex flex-col gap-6">
          <div>
            <h2
              className={`mb-2 flex text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${!isExpanded && !isHovered
                ? "lg:justify-center"
                : "justify-start px-3"
                }`}
            >
              {visualExpanded ? "Main Menu" : <HorizontaLDots className="h-5 w-5" />}
            </h2>
            {renderMenuItems(navItems, "main")}
          </div>

          {othersItems.length > 0 && (
            <div>
              <h2
                className={`mb-2 flex text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start px-3"
                  }`}
              >
                {visualExpanded ? "Others" : <HorizontaLDots className="h-5 w-5" />}
              </h2>
              {renderMenuItems(othersItems, "others")}
            </div>
          )}
        </nav>

        {visualExpanded && (
          <div className="mt-6">
            <SidebarWidget />
          </div>
        )}
      </div>
    </aside>
  );
};

export default AppSidebar;