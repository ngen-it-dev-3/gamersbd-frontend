import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canAccessAdminPath,
  getDefaultAdminPath,
} from "../components/admin/auth/adminAccess";
import {
  getOrderErrorAction,
  getOrderRequestError,
  ORDER_PERMISSION_DENIED_ERROR,
} from "../components/admin/pages/Order/orderAccessErrors";
import { getUserRoleOptions } from "../services/admin/role.service";
import { withoutCustomerPageContent } from "../services/admin/siteSetting.service";

test("staff admin routes follow the configured role boundaries", () => {
  assert.equal(canAccessAdminPath("product_editor", "/admin/products/add"), true);
  assert.equal(canAccessAdminPath("product_editor", "/admin/category-landings"), true);
  assert.equal(canAccessAdminPath("product_editor", "/admin/coupons"), false);
  assert.equal(canAccessAdminPath("marketing", "/admin/promotions"), true);
  assert.equal(canAccessAdminPath("marketing", "/admin/home-settings"), true);
  assert.equal(canAccessAdminPath("marketing", "/admin/cms/pages"), true);
  assert.equal(canAccessAdminPath("marketing", "/admin/orders/pendings"), false);
  assert.equal(canAccessAdminPath("support", "/admin/after-sales"), true);
  assert.equal(canAccessAdminPath("support", "/admin/all-products"), false);
  assert.equal(canAccessAdminPath("admin", "/admin/audit-logs"), true);
});

test("custom roles receive only routes covered by their assigned permissions", () => {
  const permissions = ["orders:read"];
  assert.equal(
    canAccessAdminPath("order-reviewer", "/admin/orders/pendings", permissions),
    true,
  );
  assert.equal(
    canAccessAdminPath("order-manager", "/admin/all-orders", ["orders:manage"]),
    true,
  );
  assert.equal(
    canAccessAdminPath("order-reviewer", "/admin/all-products", permissions),
    false,
  );
  assert.equal(
    canAccessAdminPath("order-reviewer", "/admin/profile", permissions),
    true,
  );
  assert.equal(
    canAccessAdminPath("content-editor", "/admin/cms/pages", ["marketing:manage"]),
    true,
  );
});

test("staff sign-in redirects to the first page allowed for the role", () => {
  assert.equal(getDefaultAdminPath("product_editor"), "/admin/all-products");
  assert.equal(getDefaultAdminPath("marketing"), "/admin/coupons");
  assert.equal(getDefaultAdminPath("support"), "/admin/all-orders");
  assert.equal(getDefaultAdminPath("admin"), "/admin/dashboard");
});

test("order access errors distinguish expired sessions from denied permissions", () => {
  assert.equal(getOrderErrorAction(getOrderRequestError(401)), "sign-in");
  assert.equal(getOrderRequestError(403), ORDER_PERMISSION_DENIED_ERROR);
  assert.equal(getOrderErrorAction(ORDER_PERMISSION_DENIED_ERROR), "dashboard");
  assert.equal(getOrderErrorAction(getOrderRequestError(500)), "retry");
});

test("user role options remove custom roles that collide with built-in roles", () => {
  const options = getUserRoleOptions([
    {
      _id: "legacy-admin",
      name: "Old Admin Role",
      slug: "admin",
      description: "",
      permissions: [],
      isActive: true,
    },
    {
      _id: "custom-reviewer",
      name: "Order Reviewer",
      slug: "order-reviewer",
      description: "",
      permissions: ["orders:read"],
      isActive: true,
    },
  ]);
  assert.equal(options.filter(({ value }) => value === "admin").length, 1);
  assert.equal(options.find(({ value }) => value === "admin")?.label, "Admin");
  assert.equal(options.filter(({ value }) => value === "order-reviewer").length, 1);
});

test("site settings saves no longer include customer page content fields", () => {
  const settings = withoutCustomerPageContent({
    siteName: "GamersBD",
    termsOfService: "Legacy terms",
    privacyPolicy: "Legacy privacy",
  });
  assert.equal(settings.siteName, "GamersBD");
  assert.equal("termsOfService" in settings, false);
  assert.equal("privacyPolicy" in settings, false);
});
