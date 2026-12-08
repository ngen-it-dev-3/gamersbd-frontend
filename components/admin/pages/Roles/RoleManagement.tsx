"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import {
  AdminRole,
  RoleInput,
  RolePermission,
  roleService,
} from "@/services/admin/role.service";

const emptyForm: RoleInput = { name: "", description: "", permissions: [] };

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
        loadError instanceof Error ? loadError.message : "Could not load roles.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading) void loadRoles();
  }, [authLoading, loadRoles]);

  const resetForm = () => {
    setEditingRole(null);
    setForm(emptyForm);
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
          : [...current, savedRole].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setNotice(editingRole ? "Role updated successfully." : "Role created successfully.");
      resetForm();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save this role.",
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
        deleteError instanceof Error ? deleteError.message : "Could not delete this role.",
      );
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <PageMeta title="User Roles | GamersBD Admin" description="Create roles and assign dashboard permissions." />
      <PageBreadcrumb pageTitle="User Roles" />

      <header>
        <h1 className="text-2xl font-semibold text-admin-gray-900 dark:text-admin-white">
          Custom roles & permissions
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-admin-gray-600 dark:text-admin-gray-300">
          Create a role with only the access it needs. Assign it to a user from User Management.
          API routes enforce these permissions as well as the dashboard navigation.
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/30 dark:text-green-200">
          {notice}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,0.7fr)]">
        <section className="rounded-xl border border-admin-gray-200 bg-admin-white p-5 shadow-sm dark:border-admin-gray-700 dark:bg-admin-gray-800">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-admin-gray-900 dark:text-admin-white">
                {editingRole ? `Edit ${editingRole.name}` : "Create a role"}
              </h2>
              {editingRole && (
                <p className="mt-1 text-xs text-admin-gray-500 dark:text-admin-gray-400">
                  Role key: {editingRole.slug}
                </p>
              )}
            </div>
            {editingRole && (
              <button type="button" onClick={resetForm} className="text-sm font-medium text-blue-600 hover:underline">
                Create new
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">
                Role name
              </span>
              <input
                required
                maxLength={60}
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="w-full rounded-lg border border-admin-gray-300 bg-transparent px-3 py-2 text-sm dark:border-admin-gray-600"
                placeholder="e.g. Order Reviewer"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">
                Description
              </span>
              <textarea
                maxLength={240}
                rows={2}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                className="w-full rounded-lg border border-admin-gray-300 bg-transparent px-3 py-2 text-sm dark:border-admin-gray-600"
                placeholder="Describe what this role is for"
              />
            </label>

            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-admin-gray-800 dark:text-admin-gray-100">
                Permissions
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {permissionCatalog.map((permission) => (
                  <label key={permission.key} className="flex items-start gap-2 rounded-lg border border-admin-gray-200 p-3 text-sm dark:border-admin-gray-700">
                    <input
                      type="checkbox"
                      checked={form.permissions.includes(permission.key)}
                      onChange={() => togglePermission(permission.key)}
                      className="mt-0.5"
                    />
                    <span>
                      <span className="block font-medium text-admin-gray-800 dark:text-admin-gray-100">
                        {permission.label}
                      </span>
                      <span className="text-xs text-admin-gray-500 dark:text-admin-gray-400">
                        {permission.key}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving || loading}>
                {saving ? "Saving..." : editingRole ? "Save role" : "Create role"}
              </Button>
              {editingRole && (
                <Button type="button" variant="outline" onClick={resetForm} disabled={saving}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-admin-gray-200 bg-admin-white p-5 shadow-sm dark:border-admin-gray-700 dark:bg-admin-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-admin-gray-900 dark:text-admin-white">
            Existing custom roles
          </h2>
          {loading ? (
            <p className="text-sm text-admin-gray-600 dark:text-admin-gray-300">Loading roles…</p>
          ) : roles.length === 0 ? (
            <p className="text-sm text-admin-gray-600 dark:text-admin-gray-300">No custom roles yet.</p>
          ) : (
            <ul className="space-y-3">
              {roles.map((role) => (
                <li key={role._id} className="rounded-lg border border-admin-gray-200 p-4 dark:border-admin-gray-700">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-admin-gray-900 dark:text-admin-white">{role.name}</h3>
                      <p className="mt-1 text-xs text-admin-gray-500 dark:text-admin-gray-400">{role.slug}</p>
                    </div>
                    <div className="flex shrink-0 gap-3 text-sm">
                      <button type="button" onClick={() => editRole(role)} className="font-medium text-blue-600 hover:underline">
                        Edit
                      </button>
                      <button type="button" onClick={() => void deleteRole(role)} className="font-medium text-red-600 hover:underline">
                        Delete
                      </button>
                    </div>
                  </div>
                  {role.description && (
                    <p className="mt-2 text-sm text-admin-gray-600 dark:text-admin-gray-300">{role.description}</p>
                  )}
                  <p className="mt-2 text-xs text-admin-gray-500 dark:text-admin-gray-400">
                    {role.permissions.length} permission{role.permissions.length === 1 ? "" : "s"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
