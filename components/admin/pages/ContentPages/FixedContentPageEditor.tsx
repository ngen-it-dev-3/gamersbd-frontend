"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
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

export default function FixedContentPageEditor({ slug }: FixedContentPageEditorProps) {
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
      toast.error(error instanceof Error ? error.message : "Could not load page.");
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
        form.status === "published" ? "Page saved and published." : "Page saved as draft.",
      );
    } catch (error) {
      console.error("Could not save website page:", error);
      toast.error(error instanceof Error ? error.message : "Could not save page.");
    } finally {
      setSaving(false);
    }
  };

  if (!definition) {
    return (
      <>
        <PageMeta title="Page not found | Admin" description="Unknown website page" />
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
          This website page does not exist.
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta title={`${definition.title} | Admin`} description={`Edit ${definition.title}`} />
      <PageBreadcrumb pageTitle={definition.title} />

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/admin/cms/pages"
              className="mb-2 inline-flex items-center gap-2 text-sm text-admin-gray-500 hover:text-admin-gray-900 dark:hover:text-admin-white"
            >
              <ArrowLeft size={16} />
              Website Pages
            </Link>
            <h1 className="text-2xl font-semibold text-admin-gray-900 dark:text-admin-white">
              {definition.title}
            </h1>
            <p className="mt-1 text-sm text-admin-gray-500">
              This editor saves only this page through its dedicated API.
            </p>
          </div>
          <Link
            href={definition.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-admin-gray-300 px-3 py-2 text-sm font-medium text-admin-gray-700 hover:bg-admin-gray-50 dark:border-admin-gray-600 dark:text-admin-gray-200 dark:hover:bg-admin-gray-700"
          >
            Preview page
            <ExternalLink size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="rounded-xl border border-admin-gray-200 bg-admin-white p-10 text-center text-admin-gray-500 dark:border-admin-gray-700 dark:bg-admin-gray-800">
            Loading page content...
          </div>
        ) : (
          <div className="space-y-5 rounded-xl border border-admin-gray-200 bg-admin-white p-5 dark:border-admin-gray-700 dark:bg-admin-gray-800">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">
                  Page title
                </span>
                <input
                  value={definition.title}
                  readOnly
                  className="w-full rounded-lg border border-admin-gray-300 bg-admin-gray-50 px-3 py-2 text-admin-gray-700 dark:border-admin-gray-600 dark:bg-admin-gray-900 dark:text-admin-gray-200"
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">
                  Public URL
                </span>
                <input
                  value={definition.href}
                  readOnly
                  className="w-full rounded-lg border border-admin-gray-300 bg-admin-gray-50 px-3 py-2 text-admin-gray-700 dark:border-admin-gray-600 dark:bg-admin-gray-900 dark:text-admin-gray-200"
                />
              </label>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">
                Page content
              </label>
              <RichTextEditor
                value={form.content}
                disabled={saving}
                onChange={(content) => setForm((current) => ({ ...current, content }))}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">
                  SEO title
                </span>
                <input
                  value={form.metaTitle}
                  maxLength={120}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, metaTitle: event.target.value }))
                  }
                  className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">
                  SEO description
                </span>
                <input
                  value={form.metaDescription}
                  maxLength={320}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, metaDescription: event.target.value }))
                  }
                  className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-gray-200 pt-4 dark:border-admin-gray-700">
              <label className="flex items-center gap-2 text-sm text-admin-gray-700 dark:text-admin-gray-200">
                Publish status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value as ContentPageInput["status"],
                    }))
                  }
                  className="rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 dark:border-admin-gray-600 dark:bg-admin-gray-700"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => void savePage()}
                disabled={saving || loading}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : form.status === "published"
                    ? "Save & Publish"
                    : "Save Draft"}
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
