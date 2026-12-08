import { API_ROOT_URL } from "@/services/apiBase";

export interface AdminRole {
  _id: string;
  name: string;
  slug: string;
  description: string;
  permissions: string[];
  isActive: boolean;
}

export interface RolePermission {
  key: string;
  label: string;
}

export interface UserRoleOption {
  value: string;
  label: string;
}

export interface RoleInput {
  name: string;
  description: string;
  permissions: string[];
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

async function readResponse<T>(response: Response): Promise<T> {
  const result = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | null;
  if (!response.ok || !result?.success || result.data === undefined) {
    throw new Error(result?.message || "The role request could not be completed.");
  }
  return result.data;
}

function authHeaders(token: string): HeadersInit {
  if (!token) throw new Error("An admin session is required to manage roles.");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export const roleService = {
  async list(token: string): Promise<AdminRole[]> {
    const response = await fetch(`${API_ROOT_URL}/roles`, {
      headers: authHeaders(token),
      cache: "no-store",
    });
    return readResponse<AdminRole[]>(response);
  },

  async listPermissions(token: string): Promise<RolePermission[]> {
    const response = await fetch(`${API_ROOT_URL}/roles/permissions`, {
      headers: authHeaders(token),
      cache: "no-store",
    });
    return readResponse<RolePermission[]>(response);
  },

  async create(token: string, input: RoleInput): Promise<AdminRole> {
    const response = await fetch(`${API_ROOT_URL}/roles`, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(input),
    });
    return readResponse<AdminRole>(response);
  },

  async update(
    token: string,
    roleId: string,
    input: RoleInput,
  ): Promise<AdminRole> {
    const response = await fetch(`${API_ROOT_URL}/roles/${roleId}`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify(input),
    });
    return readResponse<AdminRole>(response);
  },

  async remove(token: string, roleId: string): Promise<void> {
    const response = await fetch(`${API_ROOT_URL}/roles/${roleId}`, {
      method: "DELETE",
      headers: authHeaders(token),
    });
    const result = (await response.json().catch(() => null)) as
      | ApiResponse<unknown>
      | null;
    if (!response.ok || !result?.success) {
      throw new Error(result?.message || "The role could not be deleted.");
    }
  },
};

export const BUILT_IN_ROLE_OPTIONS: UserRoleOption[] = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
  { value: "product_editor", label: "Product Editor" },
  { value: "marketing", label: "Marketing" },
  { value: "support", label: "Support" },
  { value: "editor", label: "Legacy Editor" },
  { value: "moderator", label: "Legacy Moderator" },
];

export function getUserRoleOptions(customRoles: AdminRole[]): UserRoleOption[] {
  const options = new Map(
    BUILT_IN_ROLE_OPTIONS.map((role) => [role.value, role]),
  );
  for (const role of customRoles) {
    if (role.isActive && !options.has(role.slug)) {
      options.set(role.slug, { value: role.slug, label: role.name });
    }
  }
  return [...options.values()];
}
