"use client";
import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  EyeIcon,
  TrashBinIcon,
  EnvelopeIcon,
} from "../../icons";
import {
  MagnifyingGlassIcon,
  DocumentArrowDownIcon,
  ArrowPathIcon,
  CheckBadgeIcon,
  XMarkIcon,
  ArrowRightIcon,
  ChatBubbleLeftRightIcon,
  InboxIcon,
  ClockIcon,
  CheckCircleIcon,
  ArchiveBoxIcon,
  UserIcon,
  GlobeAltIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";
import { ViewIcon } from "lucide-react";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface Contact {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "pending" | "read" | "replied" | "archived";
  createdAt: string;
  ipAddress?: string;
  userAgent?: string;
  replyMessage?: string;
  repliedAt?: string;
}

/* ---------------------------------------------------------------- */
/* Helpers & Constants                                               */
/* ---------------------------------------------------------------- */

const fmtDate = (dateString?: string) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    color: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30",
    dot: "bg-amber-500",
    icon: ClockIcon,
  },
  read: {
    label: "Read",
    color: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30",
    dot: "bg-blue-500",
    icon: InboxIcon,
  },
  replied: {
    label: "Replied",
    color: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    dot: "bg-emerald-500",
    icon: CheckCircleIcon,
  },
  archived: {
    label: "Archived",
    color: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
    dot: "bg-slate-500",
    icon: ArchiveBoxIcon,
  },
};

const Contacts = () => {
  const { token } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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

  const fetchContacts = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_ROOT_URL}/contacts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch contacts");
      setContacts(data.data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void fetchContacts();
  }, [fetchContacts]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const updateContactStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_ROOT_URL}/contacts/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status");

      setContacts((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status: status as any } : c))
      );
      if (selectedContact?._id === id) {
        setSelectedContact((prev) =>
          prev ? { ...prev, status: status as any } : null
        );
      }
      showToast(`Marked as ${status}`, "success");
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : "Failed to update", "error");
    }
  };

  const handleDeleteContact = async () => {
    if (!token || !selectedContact) return;
    try {
      const res = await fetch(`${API_ROOT_URL}/contacts/${selectedContact._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete contact");

      setContacts((prev) => prev.filter((c) => c._id !== selectedContact._id));
      setIsDeleteModalOpen(false);
      setIsDrawerOpen(false);
      setSelectedContact(null);
      showToast("Message deleted successfully", "success");
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : "Failed to delete", "error");
    }
  };

  const openDrawer = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDrawerOpen(true);
    // Auto-mark as read when opened
    if (contact.status === "pending") {
      updateContactStatus(contact._id, "read");
    }
  };

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const q = debouncedSearch.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [contacts, debouncedSearch, statusFilter]);

  const stats = useMemo(() => ({
    total: contacts.length,
    pending: contacts.filter((c) => c.status === "pending").length,
    read: contacts.filter((c) => c.status === "read").length,
    replied: contacts.filter((c) => c.status === "replied").length,
    archived: contacts.filter((c) => c.status === "archived").length,
  }), [contacts]);

  const exportToCSV = () => {
    const headers = ["Name", "Email", "Subject", "Message", "Status", "Date"];
    const csvData = filteredContacts.map((c) => [
      c.name,
      c.email,
      c.subject,
      c.message.replace(/,/g, " "),
      c.status,
      fmtDate(c.createdAt),
    ]);
    const csvContent = [headers.join(","), ...csvData.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ------------------ render: loading ------------------ */
  if (loading && contacts.length === 0) {
    return (
      <>
        <PageMeta title="Contacts | Admin" description="Manage contact messages" />
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 h-9 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                    <div className="flex-1">
                      <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="mt-1.5 h-3 w-56 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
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

  /* ------------------ render: error ------------------ */
  if (error && contacts.length === 0) {
    return (
      <>
        <PageMeta title="Contacts | Admin" description="Manage contact messages" />
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
              <XMarkIcon className="h-8 w-8 text-rose-600 dark:text-rose-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Unable to load messages</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
            <button
              onClick={() => void fetchContacts()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700"
            >
              <ArrowPathIcon className="h-4 w-4" /> Try Again
            </button>
          </div>
        </div>
      </>
    );
  }

  /* ------------------ render: main ------------------ */
  return (
    <>
      <PageMeta title="Contacts | Admin" description="Manage contact messages" />

      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"
            }`}
          style={{ animation: "toastIn .25s ease-out" }}
        >
          {toast.type === "success" ? <CheckCircleIcon className="h-4 w-4" /> : <XMarkIcon className="h-4 w-4" />}
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => setToast({ ...toast, show: false })} className="ml-2 rounded p-0.5 hover:bg-white/10">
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
                <ChatBubbleLeftRightIcon className="h-3.5 w-3.5" />
                Inbox
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Contact Messages
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Review and manage inquiries from your storefront.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={exportToCSV}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <DocumentArrowDownIcon className="h-4 w-4" /> Export CSV
              </button>
              <button
                onClick={() => void fetchContacts()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowPathIcon className="h-4 w-4" /> Refresh
              </button>
            </div>
          </header>

          {/* Stat Cards */}
          <section className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Total" value={stats.total} icon={<InboxIcon className="h-5 w-5 text-slate-600" />} accent="bg-slate-500" />
            <StatCard label="Pending" value={stats.pending} icon={<ClockIcon className="h-5 w-5 text-amber-600" />} accent="bg-amber-500" />
            <StatCard label="Read" value={stats.read} icon={<EyeIcon className="h-5 w-5 text-blue-600" />} accent="bg-blue-500" />
            <StatCard label="Replied" value={stats.replied} icon={<CheckCircleIcon className="h-5 w-5 text-emerald-600" />} accent="bg-emerald-500" />
            <StatCard label="Archived" value={stats.archived} icon={<ArchiveBoxIcon className="h-5 w-5 text-slate-600" />} accent="bg-slate-500" />
          </section>

          {/* Filters Bar */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or subject…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:!border-slate-700 dark:!bg-slate-800 dark:!text-white dark:placeholder:text-slate-400 dark:focus:!bg-slate-800"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 transition-colors hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>


            {/* Status Chips */}
            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {[
                { value: "all", label: "All Messages" },
                { value: "pending", label: "Pending" },
                { value: "read", label: "Read" },
                { value: "replied", label: "Replied" },
                { value: "archived", label: "Archived" },
              ].map((f) => {
                const active = statusFilter === f.value;
                return (
                  <button
                    key={f.value}
                    onClick={() => setStatusFilter(f.value)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${active
                      ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-3.5">From</th>
                    <th className="px-6 py-3.5">Subject</th>
                    <th className="px-6 py-3.5">Message</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Received</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredContacts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                          <InboxIcon className="h-7 w-7 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {search ? "No messages match your search" : "No messages yet"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {search ? "Try adjusting your search terms." : "New contact submissions will appear here."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredContacts.map((contact) => {
                      const statusCfg = STATUS_CONFIG[contact.status] || STATUS_CONFIG.pending;
                      return (
                        <tr
                          key={contact._id}
                          className="group cursor-pointer transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                          onClick={() => openDrawer(contact)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
                                {contact.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                  {contact.name}
                                </p>
                                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                  {contact.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="line-clamp-1 text-sm font-medium text-slate-900 dark:text-white">
                              {contact.subject}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="line-clamp-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                              {contact.message}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusCfg.color}`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${statusCfg.dot}`} />
                              {statusCfg.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                            {fmtDate(contact.createdAt)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDrawer(contact);
                                }}
                                className="rounded-lg p-2 text-red-800 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                                title="View message"
                              >
                                <ViewIcon className="h-4 w-4 text-red-800" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedContact(contact);
                                  setIsDeleteModalOpen(true);
                                }}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                title="Delete message"
                              >
                                <TrashBinIcon className="h-4 w-4" />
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

      {/* View Message Drawer */}
      {isDrawerOpen && selectedContact && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setIsDrawerOpen(false)} />
          <aside className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900" style={{ animation: "slideIn .25s ease-out" }}>
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Message Details
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {selectedContact.subject}
                </h2>
                <div className="mt-2 flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${STATUS_CONFIG[selectedContact.status].color}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${STATUS_CONFIG[selectedContact.status].dot}`} />
                    {STATUS_CONFIG[selectedContact.status].label}
                  </span>
                </div>
              </div>
              <button onClick={() => setIsDrawerOpen(false)} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              {/* Sender Info */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-bold text-orange-600 shadow-sm dark:bg-slate-900">
                    {selectedContact.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{selectedContact.name}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1"><EnvelopeIcon className="h-3 w-3" /> {selectedContact.email}</span>
                      <span className="flex items-center gap-1"><CalendarIcon className="h-3 w-3" /> {fmtDate(selectedContact.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Message Body */}
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Message
                </h4>
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 whitespace-pre-wrap">
                  {selectedContact.message}
                </div>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                {selectedContact.ipAddress && (
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <GlobeAltIcon className="h-4 w-4" /> IP: {selectedContact.ipAddress}
                  </div>
                )}
                {selectedContact.userAgent && (
                  <div className="flex items-center gap-2 truncate text-slate-500 dark:text-slate-400">
                    <UserIcon className="h-4 w-4 flex-none" /> <span className="truncate">{selectedContact.userAgent}</span>
                  </div>
                )}
              </div>

              {/* Existing Reply (if any) */}
              {selectedContact.status === "replied" && selectedContact.replyMessage && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Your Reply
                  </h4>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                    {selectedContact.replyMessage}
                  </div>
                </div>
              )}

              {/* Reply Box */}
              {selectedContact.status !== "replied" && (
                <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
                  <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                    Reply to {selectedContact.name}
                  </h4>
                  <ReplyBox contactId={selectedContact._id} onSuccess={() => {
                    updateContactStatus(selectedContact._id, "replied");
                    setIsDrawerOpen(false);
                  }} />
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex gap-2">
                {selectedContact.status === "pending" && (
                  <button
                    onClick={() => updateContactStatus(selectedContact._id, "read")}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <EyeIcon className="h-4 w-4" /> Mark as Read
                  </button>
                )}
                {selectedContact.status !== "archived" && (
                  <button
                    onClick={() => updateContactStatus(selectedContact._id, "archived")}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ArchiveBoxIcon className="h-4 w-4" /> Archive
                  </button>
                )}
              </div>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
              >
                <TrashBinIcon className="h-4 w-4" /> Delete
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedContact && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <TrashBinIcon className="h-6 w-6" />
            </div>
            <h3 className="text-center text-lg font-bold text-slate-900 dark:text-white">
              Delete this message?
            </h3>
            <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
              Are you sure you want to permanently delete the message from{" "}
              <strong className="text-slate-900 dark:text-white">{selectedContact.name}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteContact}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </>
  );
};

/* ---------------------------------------------------------------- */
/* Sub-components                                                    */
/* ---------------------------------------------------------------- */

type StatAccent =
  | "emerald"
  | "violet"
  | "orange"
  | "blue"
  | "teal"
  | "amber"
  | "rose";

const ACCENT_MAP: Record<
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
  const matched = (Object.keys(ACCENT_MAP) as StatAccent[]).find((key) =>
    normalized.includes(key)
  );
  return matched ?? "emerald";
};

const StatCard = ({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
}) => {
  const styles = ACCENT_MAP[resolveAccent(accent)];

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
          className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${styles.badge} ${styles.ring}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

const ReplyBox = ({ contactId, onSuccess }: { contactId: string; onSuccess: () => void }) => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_ROOT_URL}/contacts/${contactId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ replyMessage: text }),
      });
      if (res.ok) {
        setText("");
        onSuccess();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
      <textarea
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your reply here…"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white resize-none"
      />
      <div className="mt-3 flex justify-end">
        <button
          onClick={handleSend}
          disabled={!text.trim() || loading}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <ArrowRightIcon className="h-4 w-4" />
          )}
          Send Reply
        </button>
      </div>
    </div>
  );
};

export default Contacts;