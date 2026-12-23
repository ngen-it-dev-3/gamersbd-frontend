export const STAFF_ROLES = [
  "admin",
  "product_editor",
  "marketing",
  "support",
  "editor",
] as const;

const routeAccess: Record<string, string[]> = {
  admin: ["/admin"],
  product_editor: [
    "/admin/profile",
    "/admin/categories",
    "/admin/category-landings",
    "/admin/all-brands",
    "/admin/all-products",
    "/admin/products",
    "/admin/edit-product",
  ],
  marketing: [
    "/admin/dashboard",
    "/admin/profile",
    "/admin/coupons",
    "/admin/promotions",
    "/admin/all-blogs",
    "/admin/faq",
    "/admin/cms/pages",
    "/admin/home-settings",
  ],
  support: [
    "/admin/profile",
    "/admin/all-orders",
    "/admin/orders",
    "/admin/after-sales",
    "/admin/contacts",
  ],
  editor: [
    "/admin/profile",
    "/admin/all-orders",
    "/admin/orders",
    "/admin/after-sales",
  ],
};

const permissionRouteAccess = [
  { permission: "analytics:read", path: "/admin/dashboard" },
  { permission: "assets:upload", path: "/admin/all-products" },
  { permission: "catalog:manage", path: "/admin/categories" },
  { permission: "catalog:manage", path: "/admin/category-landings" },
  { permission: "catalog:manage", path: "/admin/all-brands" },
  { permission: "catalog:manage", path: "/admin/all-products" },
  { permission: "catalog:manage", path: "/admin/products" },
  { permission: "catalog:manage", path: "/admin/edit-product" },
  { permission: "marketing:manage", path: "/admin/coupons" },
  { permission: "marketing:manage", path: "/admin/promotions" },
  { permission: "marketing:manage", path: "/admin/all-blogs" },
  { permission: "marketing:manage", path: "/admin/faq" },
  { permission: "marketing:manage", path: "/admin/cms/pages" },
  { permission: "marketing:manage", path: "/admin/home-settings" },
  { permission: "orders:read", path: "/admin/all-orders" },
  { permission: "orders:read", path: "/admin/orders" },
  { permission: "orders:manage", path: "/admin/all-orders" },
  { permission: "orders:manage", path: "/admin/orders" },
  { permission: "after-sales:manage", path: "/admin/after-sales" },
  { permission: "contacts:manage", path: "/admin/contacts" },
  { permission: "audit:read", path: "/admin/audit-logs" },
];

function hasPermission(permissions: string[], permission: string): boolean {
  return (
    permissions.includes(permission) ||
    (permission === "orders:read" && permissions.includes("orders:manage"))
  );
}

export function isAdminStaffRole(
  role: string | undefined,
  permissions?: string[],
): boolean {
  if (STAFF_ROLES.includes(role as (typeof STAFF_ROLES)[number])) return true;
  return Boolean(
    role &&
      role !== "user" &&
      permissions?.some((permission) =>
        permissionRouteAccess.some((route) =>
          hasPermission([permission], route.permission),
        ),
      ),
  );
}

export function canAccessAdminPath(
  role: string | undefined,
  pathname: string,
  permissions?: string[],
): boolean {
  if (role === "admin") return true;
  if (permissions && isAdminStaffRole(role, permissions)) {
    if (pathname === "/admin/profile") return true;
    return permissionRouteAccess.some(
      ({ permission, path }) =>
        hasPermission(permissions, permission) &&
        (pathname === path || pathname.startsWith(`${path}/`)),
    );
  }
  const allowedPaths = routeAccess[role || ""] || [];
  return allowedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function getDefaultAdminPath(
  role: string | undefined,
  permissions?: string[],
): string {
  switch (role) {
    case "product_editor":
      return "/admin/all-products";
    case "marketing":
      return "/admin/coupons";
    case "support":
    case "editor":
      return "/admin/all-orders";
    case "admin":
      return "/admin/dashboard";
    default:
      return (
        permissionRouteAccess.find(({ permission }) =>
          permissions && hasPermission(permissions, permission),
        )?.path || "/admin/dashboard"
      );
  }
}
