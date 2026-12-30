// pages/UserManagement/UserManagement.tsx
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import PageMeta from "../../components/common/PageMeta";
import { userService, User, CreateUserDto, UpdateUserDto } from "@/services/admin/user.service";
import {
  getUserRoleOptions,
  roleService,
  type AdminRole,
} from "@/services/admin/role.service";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  KeyIcon,
  XMarkIcon,
  CheckCircleIcon,
  XCircleIcon,
  UsersIcon,
  ShieldCheckIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import AddUserModal from "./AddUserModal";
import EditUserModal from "./EditUserModal";
import DeleteUserModal from "./DeleteUserModal";
import ChangeUserPasswordModal from "./ChangeUserPasswordModal";

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const formatDate = (dateString?: string) => {
  if (!dateString) return "—";
  try {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
};

const getUserInitials = (user: User) => {
  if (user.firstName && user.lastName) {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  }
  if (user.name) {
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
  return user.email.substring(0, 2).toUpperCase();
};

/* ---------------------------------------------------------------- */
/* Main Component                                                    */
/* ---------------------------------------------------------------- */

export default function UserManagement() {
  const { token, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [customRoles, setCustomRoles] = useState<AdminRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const roleOptions = getUserRoleOptions(customRoles);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Toast
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3200
    );
  }, []);

  /* ------------------ Fetch ------------------ */
  const fetchUsers = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError(null);
      const [data, roles] = await Promise.all([
        userService.getAllUsers(token),
        roleService.list(token),
      ]);
      setUsers(data);
      setCustomRoles(roles);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load users";
      console.error(err);
      setError(errorMessage);
      showToast(errorMessage, "error");

      if (errorMessage.includes("Unauthorized") || errorMessage.includes("login")) {
        setTimeout(() => router.push("/admin/signin"), 2000);
      }
    } finally {
      setLoading(false);
    }
  }, [token, router, showToast]);

  useEffect(() => {
    if (!authLoading) {
      if (token) {
        void fetchUsers();
      } else {
        setError("No authentication token found. Please login again.");
        setLoading(false);
      }
    }
  }, [authLoading, fetchUsers, token]);

  /* ------------------ Debounce Search ------------------ */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  /* ------------------ Filter ------------------ */
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const term = debouncedSearch.toLowerCase();
      const matchesSearch =
        (user.name?.toLowerCase() || "").includes(term) ||
        (user.email?.toLowerCase() || "").includes(term) ||
        (user.firstName?.toLowerCase() || "").includes(term) ||
        (user.lastName?.toLowerCase() || "").includes(term) ||
        (user.phone?.toLowerCase() || "").includes(term);

      const matchesRole = roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, debouncedSearch, roleFilter]);

  /* ------------------ Stats ------------------ */
  const stats = useMemo(() => ({
    total: users.length,
    admins: users.filter((u) => u.role === "admin").length,
    regular: users.filter((u) => u.role === "user").length,
  }), [users]);

  /* ------------------ CRUD Handlers ------------------ */
  const handleAddUser = async (userData: CreateUserDto) => {
    if (!token) return showToast("Authentication token not found", "error");
    try {
      const newUser = await userService.createUser(token, userData);
      setUsers([newUser, ...users]);
      showToast("User created successfully", "success");
      setAddModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create user", "error");
      throw err;
    }
  };

  const handleEditUser = async (userData: UpdateUserDto) => {
    if (!token || !selectedUser) return showToast("Missing user or token", "error");
    try {
      const updatedUser = await userService.updateUser(token, selectedUser._id, userData);
      setUsers(users.map((u) => (u._id === updatedUser._id ? updatedUser : u)));
      showToast("User updated successfully", "success");
      setEditModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update user", "error");
      throw err;
    }
  };

  const handleChangeUserPassword = async (newPassword: string) => {
    if (!token || !selectedUser) {
      throw new Error("Missing user or authentication token");
    }
    try {
      await userService.setUserPassword(token, selectedUser._id, newPassword);
      showToast("User password updated successfully", "success");
      setPasswordModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update password", "error");
      throw err;
    }
  };

  const handleDeleteUser = async () => {
    if (!token || !selectedUser) return showToast("Missing user or token", "error");
    try {
      await userService.deleteUser(token, selectedUser._id);
      setUsers(users.filter((u) => u._id !== selectedUser._id));
      showToast("User deleted successfully", "success");
      setDeleteModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete user", "error");
      throw err;
    }
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };

  const openDeleteModal = (user: User) => {
    setSelectedUser(user);
    setDeleteModalOpen(true);
  };

  const openPasswordModal = (user: User) => {
    setSelectedUser(user);
    setPasswordModalOpen(true);
  };

  /* ------------------ Render: Loading ------------------ */
  if (loading && users.length === 0) {
    return (
      <>
        <PageMeta title="User Management | GamersBD Admin" description="Manage system users" />
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
          <div className="mx-auto container">
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                    <div className="flex-1">
                      <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="mt-1.5 h-3 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                    <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ------------------ Render: Error ------------------ */
  if (error && users.length === 0) {
    return (
      <>
        <PageMeta title="User Management | GamersBD Admin" description="Manage system users" />
        {/* <PageBreadcrumb pageTitle="User Management" /> */}
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
              <XCircleIcon className="h-8 w-8 text-rose-600 dark:text-rose-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Error Loading Users</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
            <button
              onClick={() => void fetchUsers()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        </div>
      </>
    );
  }

  /* ------------------ Render: Main ------------------ */
  return (
    <>
      <PageMeta title="User Management | GamersBD Admin" description="Manage system users" />
      {/* <PageBreadcrumb pageTitle="User Management" /> */}

      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"
            }`}
          style={{ animation: "toastIn .25s ease-out" }}
        >
          {toast.type === "success" ? <CheckCircleIcon className="h-4 w-4" /> : <XCircleIcon className="h-4 w-4" />}
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => setToast({ show: false, message: "", type: "success" })}
            className="rounded p-0.5 hover:bg-white/10"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">

          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <UsersIcon className="h-3.5 w-3.5" />
                Administration
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                User Management
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage staff accounts and platform access roles.
              </p>
            </div>
            <button
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              <PlusIcon className="h-4 w-4" /> Add User
            </button>
          </header>

          {/* Stat Cards */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Total Users"
              value={stats.total}
              accent="bg-orange-500 text-orange-600"
              icon={<UsersIcon className="h-5 w-5 text-orange-600" />}
            />
            <StatCard
              label="Admins"
              value={stats.admins}
              accent="bg-violet-500 text-violet-600"
              icon={<ShieldCheckIcon className="h-5 w-5 text-violet-600" />}
            />
            <StatCard
              label="Regular Users"
              value={stats.regular}
              accent="bg-emerald-500 text-emerald-600"
              icon={<UserIcon className="h-5 w-5 text-emerald-600" />}
            />
          </section>

          {/* Filters */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or phone…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="relative">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Admins</option>
                  <option value="product_editor">Product Editors</option>
                  <option value="marketing">Marketing</option>
                  <option value="support">Support</option>
                  <option value="editor">Legacy Editor</option>
                  <option value="moderator">Legacy Moderator</option>
                  <option value="user">Users</option>
                  {customRoles.map((role) => (
                    <option key={role._id} value={role.slug}>{role.name}</option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </section>

          {/* Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-3.5">User</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5">Joined</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                          <UsersIcon className="h-7 w-7 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {search || roleFilter !== "all" ? "No users found" : "No users yet"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {search || roleFilter !== "all"
                            ? "Try adjusting your search or filter."
                            : "Add your first staff member to get started."}
                        </p>
                        {!search && roleFilter === "all" && users.length === 0 && (
                          <button
                            onClick={() => setAddModalOpen(true)}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700"
                          >
                            <PlusIcon className="h-4 w-4" /> Add First User
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const roleLabel = roleOptions.find((r) => r.value === user.role)?.label || user.role;
                      const isAdmin = user.role === "admin";

                      return (
                        <tr
                          key={user._id}
                          className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 flex-none items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-xs font-bold text-white shadow-sm">
                                {user.avatar ? (
                                  <img
                                    src={user.avatar}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                      const img = e.currentTarget;
                                      img.style.display = "none";
                                      img.parentElement!.innerText = getUserInitials(user);
                                    }}
                                  />
                                ) : (
                                  getUserInitials(user)
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                                  {user.name || `${user.firstName} ${user.lastName}`.trim()}
                                </p>
                                <p className="text-xs text-slate-500 md:hidden dark:text-slate-400">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="hidden whitespace-nowrap px-6 py-4 text-sm text-slate-500 md:table-cell dark:text-slate-400">
                            {user.email}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${isAdmin
                                ? "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30"
                                : "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30"
                                }`}
                            >
                              {roleLabel}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-right">
                            <div className="admin-row-actions inline-flex items-center gap-1.5">
                              <button
                                onClick={() =>
                                  window.location.assign(
                                    `/admin/customer-360/${user._id}`,
                                  )
                                }
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-500/10"
                                title="Open Customer 360"
                              >
                                <UsersIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => openPasswordModal(user)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10"
                                title="Change user password"
                                aria-label={`Change password for ${user.name || user.email}`}
                              >
                                <KeyIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => openEditModal(user)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                                title="Edit user"
                              >
                                <PencilSquareIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => openDeleteModal(user)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                title="Delete user"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {/* Modals */}
      <AddUserModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleAddUser}
        roles={roleOptions}
      />
      <EditUserModal
        isOpen={editModalOpen}
        user={selectedUser}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedUser(null);
        }}
        onSave={handleEditUser}
        roles={roleOptions}
      />
      <DeleteUserModal
        isOpen={deleteModalOpen}
        user={selectedUser}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedUser(null);
        }}
        onConfirm={handleDeleteUser}
      />
      <ChangeUserPasswordModal
        isOpen={passwordModalOpen}
        user={selectedUser}
        onClose={() => {
          setPasswordModalOpen(false);
          setSelectedUser(null);
        }}
        onSave={handleChangeUserPassword}
      />

      <style>{`
        @keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </>
  );
}

/* ---------------------------------------------------------------- */
/* Small components                                                  */
/* ---------------------------------------------------------------- */

function ChevronDownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}

import React from "react";

type StatAccent =
  | "emerald"
  | "violet"
  | "orange"
  | "blue"
  | "teal"
  | "amber"
  | "rose";

const ACCENT_STYLES: Record<
  StatAccent,
  { glow: string; badge: string; ring: string }
> = {
  emerald: {
    glow: "bg-emerald-500",
    badge:
      "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300",
    ring: "ring-emerald-500/20 dark:ring-emerald-400/25",
  },
  violet: {
    glow: "bg-violet-500",
    badge:
      "bg-violet-500/15 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300",
    ring: "ring-violet-500/20 dark:ring-violet-400/25",
  },
  orange: {
    glow: "bg-orange-500",
    badge:
      "bg-orange-500/15 text-orange-600 dark:bg-orange-400/15 dark:text-orange-300",
    ring: "ring-orange-500/20 dark:ring-orange-400/25",
  },
  blue: {
    glow: "bg-blue-500",
    badge:
      "bg-blue-500/15 text-blue-600 dark:bg-blue-400/15 dark:text-blue-300",
    ring: "ring-blue-500/20 dark:ring-blue-400/25",
  },
  teal: {
    glow: "bg-teal-500",
    badge:
      "bg-teal-500/15 text-teal-600 dark:bg-teal-400/15 dark:text-teal-300",
    ring: "ring-teal-500/20 dark:ring-teal-400/25",
  },
  amber: {
    glow: "bg-amber-500",
    badge:
      "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300",
    ring: "ring-amber-500/20 dark:ring-amber-400/25",
  },
  rose: {
    glow: "bg-rose-500",
    badge:
      "bg-rose-500/15 text-rose-600 dark:bg-rose-400/15 dark:text-rose-300",
    ring: "ring-rose-500/20 dark:ring-rose-400/25",
  },
};

const resolveAccent = (accent: string): StatAccent => {
  const normalized = accent.toLowerCase();
  const matched = (Object.keys(ACCENT_STYLES) as StatAccent[]).find((key) =>
    normalized.includes(key)
  );
  return matched ?? "emerald";
};

function StatCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: number;
  accent: string;
  icon: React.ReactNode;
}) {
  const styles = ACCENT_STYLES[resolveAccent(accent)];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:border-slate-700 dark:hover:shadow-black/30">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-25 dark:opacity-20 dark:group-hover:opacity-30 ${styles.glow}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value.toLocaleString()}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${styles.badge} ${styles.ring}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
