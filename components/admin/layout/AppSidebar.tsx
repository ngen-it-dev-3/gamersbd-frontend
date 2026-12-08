import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Assume these icons are imported from an icon library
import { ChevronDownIcon, HorizontaLDots, UserCircleIcon } from "../icons";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";
import { canAccessAdminPath } from "../auth/adminAccess";
import SidebarWidget from "./SidebarWidget";
import {  CogIcon, DocumentTextIcon, HomeIcon, ShoppingBagIcon, SquaresPlusIcon } from "@heroicons/react/24/outline";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  {
    icon: <HomeIcon />,
    name: "Dashboard",
    path: "/admin/dashboard",
  },
  {
    name: "Products & Categories",
    icon: <SquaresPlusIcon />,
    path: "/admin/products",
    subItems: [
      { name: "Categories", path: "/admin/categories", pro: false },
      // { name: "Subcategories", path: "/subcategories", pro: false },
      { name: "Brands", path: "/admin/all-brands", pro: false },
      { name: "All Products", path: "/admin/all-products", pro: false },
      { name: "Add Product", path: "/admin/products/add", pro: false },
      // { name: "Inventory / Stock", path: "/inventory", pro: false },
      // { name: "Product Reviews", path: "/reviews", pro: false },
    ],
  },
  {
    name: "Order Management",
    icon: <ShoppingBagIcon />, // or <TruckIcon />
    path: "/admin/orders",
    subItems: [
      { name: "All Orders", path: "/admin/all-orders", pro: false },
      { name: "Pending Orders", path: "/admin/orders/pendings", pro: false },
      // { name: "Processing Orders", path: "/orders/processing", pro: false },
      // { name: "Shipped Orders", path: "/orders/shipped", pro: false },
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
      // { name: "User Roles", path: "/user-roles", pro: true },
    ],
  },
  // {
  //   name: "Marketing & Promotions",
  //   icon: <MegaphoneIcon />, // or <GiftIcon />
  //   path: "/marketing",
  //   subItems: [
  //     { name: "Coupons / Vouchers", path: "/coupons", pro: false },
  //     { name: "Banner Management", path: "/banners", pro: false },
  //     { name: "Flash Sales", path: "/flash-sales", pro: true },
  //     { name: "Newsletter", path: "/newsletter", pro: false },
  //   ],
  // },
  {
    name: "Marketing & Promotions",
    icon: <DocumentTextIcon />,
    path: "/admin/coupons",
    subItems: [
      { name: "Coupons / Vouchers", path: "/admin/coupons", pro: false },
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
      { name: "Category Landing Pages", path: "/admin/category-landings", pro: false },
      { name: "Contacts Messages", path: "/admin/contacts", pro: false },
      { name: "Home Page", path: "/admin/home-settings", pro: false },
    ],
  },
  // {
  //   name: "Reports & Analytics",
  //   icon: <ChartBarIcon />,
  //   path: "/reports",
  //   subItems: [
  //     { name: "Sales Report", path: "/reports/sales", pro: false },
  //     { name: "Product Performance", path: "/reports/products", pro: false },
  //     { name: "User Activity", path: "/reports/users", pro: true },
  //   ],
  // },
  {
    name: "Settings",
    icon: <CogIcon />,
    path: "/admin/site-settings",
  },
  {
    name: "Activity Audit",
    icon: <DocumentTextIcon />,
    path: "/admin/audit-logs",
  },
];

const othersItems: NavItem[] = [
  // {
  //   icon: <PieChartIcon />,
  //   name: "Charts",
  //   subItems: [
  //     { name: "Line Chart", path: "/line-chart", pro: false },
  //     { name: "Bar Chart", path: "/bar-chart", pro: false },
  //   ],
  // },
  // {
  //   icon: <BoxCubeIcon />,
  //   name: "UI Elements",
  //   subItems: [
  //     { name: "Alerts", path: "/alerts", pro: false },
  //     { name: "Avatar", path: "/avatars", pro: false },
  //     { name: "Badge", path: "/badge", pro: false },
  //     { name: "Buttons", path: "/buttons", pro: false },
  //     { name: "Images", path: "/images", pro: false },
  //     { name: "Videos", path: "/videos", pro: false },
  //   ],
  // },
  // {
  //   icon: <PlugInIcon />,
  //   name: "Authentication",
  //   subItems: [
  //     { name: "Sign In", path: "/signin", pro: false },
  //     { name: "Sign Up", path: "/signup", pro: false },
  //   ],
  // },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { user } = useAuth();
  const pathname = usePathname();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {},
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => {
      return pathname === path;
    },
    [pathname],
  );

  useEffect(() => {
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "others",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [pathname, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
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
      <ul className="flex flex-col gap-4">
      {visibleItems.map(({ nav, index, subItems }) => {
        const visibleNav = subItems ? { ...nav, subItems } : nav;
        return (
        <li key={nav.name}>
          {visibleNav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
              } cursor-pointer ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
              }`}
            >
              <span
                className={`menu-item-icon-size  ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                }`}
              >
                {visibleNav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{visibleNav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            visibleNav.path && (
              <Link
                href={visibleNav.path}
                className={`menu-item group ${
                  isActive(visibleNav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`menu-item-icon-size ${
                    isActive(visibleNav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                  }`}
                >
                  {visibleNav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
              </Link>
            )
          )}
          {visibleNav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {visibleNav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      href={subItem.path}
                      className={`menu-dropdown-item ${
                        isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                      }`}
                    >
                      {subItem.name}
                      <span className="flex items-center gap-1 ml-auto">
                        {subItem.new && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            new
                          </span>
                        )}
                        {subItem.pro && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            pro
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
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
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-admin-white dark:bg-admin-gray-900 dark:border-admin-gray-800 text-admin-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-admin-gray-200 
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
              ? "w-[290px]"
              : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link href="/admin/dashboard">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <img
                className="dark:hidden"
                src="/GamersBD-logo.png"
                alt="Logo"
                width={150}
                height={40}
              />
              <img
                className="hidden dark:block"
                src="/GamersBD-logo.png"
                alt="Logo"
                width={150}
                height={40}
              />
            </>
          ) : (
            <img src="/GamersBD-logo.png" alt="Logo" width={32} height={32} />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-admin-gray-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "MAIN MENU"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>
            {othersItems.length > 0 && (
              <div className="">
                <h2
                  className={`mb-4 text-xs uppercase flex leading-[20px] text-admin-gray-400 ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "justify-start"
                  }`}
                >
                  {isExpanded || isHovered || isMobileOpen ? (
                    "OTHERS"
                  ) : (
                    <HorizontaLDots />
                  )}
                </h2>
                {renderMenuItems(othersItems, "others")}
              </div>
            )}
          </div>
        </nav>
        {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null}
      </div>
    </aside>
  );
};

export default AppSidebar;
