"use client";

import { useCallback, useEffect, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";

interface AuditChange {
  field: string;
  before: unknown;
  after: unknown;
}

interface AuditEntry {
  _id: string;
  actorName: string;
  actorEmail: string;
  action: string;
  entityName: string;
  entityId: string;
  changes: AuditChange[];
  createdAt: string;
}

const formatValue = (value: unknown) => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

export default function AuditLogs() {
  const { token } = useAuth();
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_ROOT_URL}/audit-logs?limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to load audit history");
      }
      setEntries(result.data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load audit history",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <div className="p-6">
      <PageMeta title="Activity Audit | GamersBD Admin" description="Product price and stock changes" />
      <PageBreadcrumb pageTitle="Activity Audit" />
      <section className="mt-6 overflow-hidden rounded-xl border border-admin-gray-200 bg-admin-white dark:border-admin-gray-700 dark:bg-admin-gray-800">
        <div className="border-b border-admin-gray-200 p-4 dark:border-admin-gray-700">
          <h1 className="text-lg font-semibold text-admin-gray-900 dark:text-admin-white">
            Product price and stock changes
          </h1>
          <p className="mt-1 text-sm text-admin-gray-500 dark:text-admin-gray-400">
            Staff identity, timestamp, and before/after values are recorded for product changes.
          </p>
        </div>
        {error && (
          <p role="alert" className="p-4 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        {loading ? (
          <p className="p-4 text-sm text-admin-gray-500">Loading audit history…</p>
        ) : entries.length === 0 ? (
          <p className="p-4 text-sm text-admin-gray-500">No product changes recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-admin-gray-50 text-admin-gray-600 dark:bg-admin-gray-900 dark:text-admin-gray-300">
                <tr>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Staff</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Changes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-gray-200 dark:divide-admin-gray-700">
                {entries.map((entry) => (
                  <tr key={entry._id} className="text-admin-gray-800 dark:text-admin-gray-200">
                    <td className="whitespace-nowrap px-4 py-3">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div>{entry.actorName}</div>
                      <div className="text-xs text-admin-gray-500">{entry.actorEmail}</div>
                    </td>
                    <td className="px-4 py-3">{entry.entityName}</td>
                    <td className="px-4 py-3">{entry.action}</td>
                    <td className="px-4 py-3">
                      <ul className="space-y-1">
                        {entry.changes.map((change) => (
                          <li key={change.field}>
                            <span className="font-medium">{change.field}:</span>{" "}
                            {formatValue(change.before)} → {formatValue(change.after)}
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
