"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import {
  AdminRole,
  RoleInput,
  RolePermission,
  roleService,
} from "@/services/admin/role.service";
import {
  ShieldCheckIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  XMarkIcon,
  ArrowPathIcon,
  KeyIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

/* ---------------------------------------------------------------- */
/* Constants                                                         */
/* ---------------------------------------------------------------- */

const emptyForm: RoleInput = { name: "", description: "", permissions: [] };

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function RoleManagement() {
  const { token, isLoading: authLoading } = useAuth();

  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [permissionCatalog, setPermissionCatalog] = useState<RolePermission[]>([]);
  const [form, setForm] = useState<RoleInput>(emptyForm);
  const [editingRole, setEditingRole] = useState<AdminRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  /* ------------------ load ------------------ */
  const loadRoles = useCallback(async () => {
    if (!token) {
      setError("An admin session is required to manage roles.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [savedRoles, permissions] = await Promise.all([
        roleService.list(token),
        roleService.listPermissions(token),
      ]);
      setRoles(savedRoles);
      setPermissionCatalog(permissions);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load roles."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading) void loadRoles();
  }, [authLoading, loadRoles]);

  /* ------------------ form ------------------ */
  const resetForm = () => {
    setEditingRole(null);
    setForm(emptyForm);
    setError("");
    setNotice("");
  };

  const togglePermission = (permission: string) => {
    setForm((current) => ({
      ...current,
      permissions: current.permissions.includes(permission)
        ? current.permissions.filter((item) => item !== permission)
        : [...current.permissions, permission],
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      setError("Your admin session is not available. Please sign in.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const savedRole = editingRole
        ? await roleService.update(token, editingRole._id, form)
        : await roleService.create(token, form);
      setRoles((current) =>
        editingRole
          ? current.map((role) => (role._id === savedRole._id ? savedRole : role))
          : [...current, savedRole].sort((a, b) => a.name.localeCompare(b.name))
      );
      setNotice(
        editingRole ? "Role updated successfully." : "Role created successfully."
      );
      resetForm();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save this role."
      );
    } finally {
      setSaving(false);
    }
  };

  const editRole = (role: AdminRole) => {
    setEditingRole(role);
    setForm({
      name: role.name,
      description: role.description || "",
      permissions: [...role.permissions],
    });
    setError("");
    setNotice("");
  };

  const deleteRole = async (role: AdminRole) => {
    if (!token || !window.confirm(`Delete the "${role.name}" role?`)) return;
    setError("");
    setNotice("");
    try {
      await roleService.remove(token, role._id);
      setRoles((current) => current.filter((item) => item._id !== role._id));
      if (editingRole?._id === role._id) resetForm();
      setNotice("Role deleted successfully.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this role."
      );
    }
  };

  /* ------------------ render ------------------ */
  return (
    <>
      <PageMeta
        title="User Roles | GamersBD Admin"
        description="Create roles and assign dashboard permissions."
      />
      {/* <PageBreadcrumb pageTitle="User Roles" /> */}

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                Access control
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Roles & Permissions
              </h1>
              <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
                Create roles with only the access they need. Assign them from{" "}
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  User Management
                </span>
                .
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadRoles()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowPathIcon className="h-4 w-4" /> Refresh
              </button>
              {editingRole && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700"
                >
                  <PlusIcon className="h-4 w-4" /> New role
                </button>
              )}
            </div>
          </header>

          {/* Banners */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <XCircleIcon className="mt-0.5 h-4 w-4 flex-none" />
              <span className="flex-1">{error}</span>
              <button
                onClick={() => setError("")}
                className="rounded p-0.5 hover:bg-white/30"
                aria-label="Dismiss"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="mb-6 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
            >
              <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-none" />
              <span className="flex-1">{notice}</span>
              <button
                onClick={() => setNotice("")}
                className="rounded p-0.5 hover:bg-white/30"
                aria-label="Dismiss"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Grid */}
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)]">
            {/* FORM */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {editingRole ? `Edit "${editingRole.name}"` : "Create a role"}
                  </h2>
                  {editingRole && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Slug: <span className="font-mono">{editingRole.slug}</span>
                    </p>
                  )}
                </div>
                {editingRole && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-orange-600 transition hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-500/10"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="roleName"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Role Name
                  </label>
                  <input
                    id="roleName"
                    required
                    maxLength={60}
                    value={form.name}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, name: e.target.value }))
                    }
                    placeholder="e.g. Order Reviewer"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="roleDesc"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Description
                  </label>
                  <textarea
                    id="roleDesc"
                    maxLength={240}
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      setForm((c) => ({ ...c, description: e.target.value }))
                    }
                    placeholder="What is this role for?"
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>

                <fieldset>
                  <legend className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <KeyIcon className="h-3.5 w-3.5" /> Permissions
                    <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {form.permissions.length} selected
                    </span>
                  </legend>
                  {loading && permissionCatalog.length === 0 ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="grid max-h-[420px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                      {permissionCatalog.map((permission) => {
                        const checked = form.permissions.includes(permission.key);
                        return (
                          <label
                            key={permission.key}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${checked
                                ? "border-orange-300 bg-orange-50 dark:border-orange-500/40 dark:bg-orange-500/10"
                                : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60"
                              }`}
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded border transition ${checked
                                  ? "border-orange-500 bg-orange-500 text-white"
                                  : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
                                }`}
                            >
                              {checked && (
                                <CheckCircleIcon className="h-3 w-3" strokeWidth={3} />
                              )}
                            </span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePermission(permission.key)}
                              className="sr-only"
                            />
                            <span className="min-w-0">
                              <span
                                className={`block text-sm font-medium ${checked
                                    ? "text-orange-800 dark:text-orange-200"
                                    : "text-slate-800 dark:text-slate-100"
                                  }`}
                              >
                                {permission.label}
                              </span>
                              <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {permission.key}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </fieldset>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="submit"
                    disabled={saving || loading || !form.name.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <ArrowPathIcon className="h-4 w-4 animate-spin" /> Saving…
                      </>
                    ) : editingRole ? (
                      "Save changes"
                    ) : (
                      <>
                        <PlusIcon className="h-4 w-4" /> Create role
                      </>
                    )}
                  </button>
                  {editingRole && (
                    <button
                      type="button"
                      onClick={resetForm}
                      disabled={saving}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* LIST */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <UserGroupIcon className="h-4 w-4 text-slate-500" />
                  Custom roles
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {roles.length}
                </span>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                    />
                  ))}
                </div>
              ) : roles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-12 text-center dark:border-slate-800 dark:bg-slate-800/30">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm dark:bg-slate-900">
                    <ShieldCheckIcon className="h-6 w-6 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    No custom roles yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Create one to give staff scoped access.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {roles.map((role) => (
                    <li
                      key={role._id}
                      className={`group rounded-xl border p-4 transition ${editingRole?._id === role._id
                          ? "border-orange-300 bg-orange-50/60 dark:border-orange-500/40 dark:bg-orange-500/5"
                          : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {role.name}
                          </h3>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {role.slug}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => editRole(role)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                            aria-label={`Edit ${role.name}`}
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteRole(role)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                            aria-label={`Delete ${role.name}`}
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {role.description && (
                        <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                          {role.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {role.permissions.slice(0, 3).map((p) => (
                          <span
                            key={p}
                            className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {p}
                          </span>
                        ))}
                        {role.permissions.length > 3 && (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            +{role.permissions.length - 3} more
                          </span>
                        )}
                        {role.permissions.length === 0 && (
                          <span className="text-[11px] italic text-slate-400 dark:text-slate-500">
                            No permissions
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}