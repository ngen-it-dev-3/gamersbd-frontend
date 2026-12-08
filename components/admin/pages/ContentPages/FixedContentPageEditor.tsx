"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Save,
  Search,
  Send,
  AlertCircle,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import RichTextEditor from "../../components/RichTextEditor";
import {
  contentPageService,
  fixedContentPages,
  type ContentPageInput,
  type FixedContentPageSlug,
} from "@/services/admin/contentPage.service";

interface FixedContentPageEditorProps {
  slug: string;
}

const emptyForm = (title: string, slug: string): ContentPageInput => ({
  title,
  slug,
  content: "",
  status: "draft",
  metaTitle: "",
  metaDescription: "",
});

/* ---------- Small presentational helpers ---------- */

function FieldLabel({
  children,
  htmlFor,
}: {
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
    >
      {children}
    </label>
  );
}

function ReadOnlyField({
  id,
  value,
  icon,
}: {
  id: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400 dark:text-slate-500">
          {icon}
        </span>
      )}
      <input
        id={id}
        value={value}
        readOnly
        className={`w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-sm text-slate-600 shadow-sm outline-none transition dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 ${icon ? "pl-9 pr-3" : "px-3"
          }`}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: ContentPageInput["status"] }) {
  const isPublished = status === "published";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${isPublished
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30"
          : "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30"
        }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isPublished ? "bg-emerald-500" : "bg-amber-500"
          }`}
      />
      {isPublished ? "Published" : "Draft"}
    </span>
  );
}

function Skeleton() {
  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700/60" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-64 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700/60" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700/60" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Main component ---------- */

export default function FixedContentPageEditor({
  slug,
}: FixedContentPageEditorProps) {
  const { token, isLoading: authLoading } = useAuth();
  const definition = useMemo(
    () => fixedContentPages.find((page) => page.slug === slug),
    [slug],
  );

  const [form, setForm] = useState<ContentPageInput>(() =>
    emptyForm(definition?.title || "", slug),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPage = useCallback(async () => {
    if (!definition || !token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const page = await contentPageService.getAdminPage(
        token,
        definition.slug as FixedContentPageSlug,
      );
      setForm({
        title: definition.title,
        slug: definition.slug,
        content: page.content || "",
        status: page.status,
        metaTitle: page.metaTitle || "",
        metaDescription: page.metaDescription || "",
      });
    } catch (error) {
      console.error("Could not load website page:", error);
      toast.error(
        error instanceof Error ? error.message : "Could not load page.",
      );
    } finally {
      setLoading(false);
    }
  }, [definition, token]);

  useEffect(() => {
    if (!authLoading) void loadPage();
  }, [authLoading, loadPage]);

  const savePage = async () => {
    if (!definition) return;
    if (!token) {
      toast.error("Please sign in again to manage pages.");
      return;
    }
    if (
      form.status === "published" &&
      !form.content.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, "").trim()
    ) {
      toast.error("Add page content before publishing.");
      return;
    }
    setSaving(true);
    try {
      await contentPageService.updateFixed(
        token,
        definition.slug as FixedContentPageSlug,
        form,
      );
      toast.success(
        form.status === "published"
          ? "Page saved and published."
          : "Page saved as draft.",
      );
    } catch (error) {
      console.error("Could not save website page:", error);
      toast.error(
        error instanceof Error ? error.message : "Could not save page.",
      );
    } finally {
      setSaving(false);
    }
  };

  /* ----- Not found ----- */
  if (!definition) {
    return (
      <>
        <PageMeta
          title="Page not found | Admin"
          description="Unknown website page"
        />
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-semibold">Page not found</p>
            <p className="text-sm opacity-80">
              This website page does not exist.
            </p>
          </div>
        </div>
      </>
    );
  }

  const isPublished = form.status === "published";

  return (
    <>
      <PageMeta
        title={`${definition.title} | Admin`}
        description={`Edit ${definition.title}`}
      />

      <section className="mx-auto container space-y-6 py-5">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              href="/admin/cms/pages"
              className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft size={15} />
              Website Pages
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {definition.title}
              </h1>
              <StatusBadge status={form.status} />
            </div>
            <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
              This editor saves only this page through its dedicated API.
            </p>
          </div>

          <Link
            href={definition.href}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Preview page
            <ExternalLink
              size={15}
              className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Body */}
        {loading ? (
          <Skeleton />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            {/* ── Section: Page info ── */}
            <div className="border-b border-slate-200 p-5 dark:border-slate-700 sm:p-6">
              <div className="mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h2 className="text-sm font-semibold">Page information</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="page-title">
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                    Page title
                  </FieldLabel>
                  <ReadOnlyField
                    id="page-title"
                    value={definition.title}
                    icon={<FileText size={15} />}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="public-url">
                    <Globe className="h-3.5 w-3.5 text-slate-400" />
                    Public URL
                  </FieldLabel>
                  <ReadOnlyField
                    id="public-url"
                    value={definition.href}
                    icon={<Globe size={15} />}
                  />
                </div>
              </div>
            </div>

            {/* ── Section: Content ── */}
            <div className="border-b border-slate-200 p-5 dark:border-slate-700 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                  <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <h2 className="text-sm font-semibold">Page content</h2>
                </div>
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {form.content.replace(/<[^>]*>/g, "").trim().length} chars
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 [&_.ql-toolbar]:rounded-t-xl [&_.ql-container]:rounded-b-xl [&_.ql-editor]:min-h-[280px]">
                <RichTextEditor
                  value={form.content}
                  disabled={saving}
                  onChange={(content) =>
                    setForm((current) => ({ ...current, content }))
                  }
                />
              </div>
            </div>

            {/* ── Section: SEO ── */}
            <div className="border-b border-slate-200 p-5 dark:border-slate-700 sm:p-6">
              <div className="mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                <Search className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h2 className="text-sm font-semibold">SEO settings</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="meta-title">SEO title</FieldLabel>
                  <input
                    id="meta-title"
                    value={form.metaTitle}
                    maxLength={120}
                    placeholder="Enter a compelling SEO title…"
                    onChange={(e) =>
                      setForm((current) => ({
                        ...current,
                        metaTitle: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-400"
                  />
                  <div className="mt-1.5 flex justify-end">
                    <span
                      className={`text-xs ${form.metaTitle.length > 100
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-slate-400"
                        }`}
                    >
                      {form.metaTitle.length}/120
                    </span>
                  </div>
                </div>
                <div>
                  <FieldLabel htmlFor="meta-description">
                    SEO description
                  </FieldLabel>
                  <input
                    id="meta-description"
                    value={form.metaDescription}
                    maxLength={320}
                    placeholder="Briefly describe the page for search engines…"
                    onChange={(e) =>
                      setForm((current) => ({
                        ...current,
                        metaDescription: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-400"
                  />
                  <div className="mt-1.5 flex justify-end">
                    <span
                      className={`text-xs ${form.metaDescription.length > 160
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-slate-400"
                        }`}
                    >
                      {form.metaDescription.length}/320
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Sticky footer / actions ── */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 p-5 dark:bg-slate-900/40 sm:p-6">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Status
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((current) => ({
                        ...current,
                        status: e.target.value as ContentPageInput["status"],
                      }))
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:focus:border-blue-400"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>
              </div>

              <button
                type="button"
                onClick={() => void savePage()}
                disabled={saving || loading}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-800"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : isPublished ? (
                  <>
                    <Send className="h-4 w-4" />
                    Save &amp; Publish
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Draft
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}