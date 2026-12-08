"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, LayoutTemplate, Pencil } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import {
  contentPageService,
  fixedContentPages,
  type ContentPage,
} from "@/services/admin/contentPage.service";
import { aboutPageService, type AboutPage } from "@/services/admin/aboutPage.service";

export default function ContentPages() {
  const { token, isLoading: authLoading } = useAuth();
  const [pages, setPages] = useState<ContentPage[]>([]);
  const [aboutPage, setAboutPage] = useState<AboutPage | null>(null);
  const [loading, setLoading] = useState(true);

  const loadPages = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [contentPages, about] = await Promise.all([
        contentPageService.list(token),
        aboutPageService.get(token),
      ]);
      setPages(contentPages);
      setAboutPage(about);
    } catch (error) {
      console.error("Could not load website pages:", error);
      toast.error(error instanceof Error ? error.message : "Could not load pages");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading) void loadPages();
  }, [authLoading, loadPages]);

  const getPage = (slug: string) => pages.find((page) => page.slug === slug);

  return (
    <>
      <PageMeta title="Website Pages | Admin" description="Manage customer-facing website pages" />
      <PageBreadcrumb pageTitle="Website Pages" />

      <section className="space-y-5">
        <div className="rounded-xl border border-admin-gray-200 bg-admin-white p-5 dark:border-admin-gray-700 dark:bg-admin-gray-800">
          <h1 className="text-xl font-semibold text-admin-gray-900 dark:text-admin-white">
            Website Pages
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-admin-gray-500 dark:text-admin-gray-400">
            Each customer-facing page has its own editor and API. Policy pages use the rich-text editor; About Us has an ordered section editor.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-admin-gray-200 bg-admin-white p-10 text-center text-admin-gray-500 dark:border-admin-gray-700 dark:bg-admin-gray-800">
            Loading website pages...
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <article className="flex flex-col rounded-xl border border-purple-200 bg-admin-white p-5 shadow-sm dark:border-purple-900 dark:bg-admin-gray-800">
              <div className="flex items-start gap-3">
                <span className="rounded-lg bg-purple-100 p-2 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                  <LayoutTemplate size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-admin-gray-900 dark:text-admin-white">About Us</h2>
                  <p className="mt-1 text-sm text-admin-gray-500 dark:text-admin-gray-400">
                    {aboutPage?.sections.length || 7} editable sections
                  </p>
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <span className="text-xs text-admin-gray-500">Section-based page</span>
                <div className="flex gap-2">
                  <Link
                    href="/about"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Preview About Us"
                    className="rounded-lg p-2 text-admin-gray-500 hover:bg-admin-gray-100 dark:hover:bg-admin-gray-700"
                  >
                    <ExternalLink size={17} />
                  </Link>
                  <Link
                    href="/admin/cms/pages/about-us"
                    aria-label="Edit About Us"
                    className="rounded-lg p-2 text-purple-700 hover:bg-purple-50 dark:text-purple-300 dark:hover:bg-purple-900/20"
                  >
                    <Pencil size={17} />
                  </Link>
                </div>
              </div>
            </article>

            {fixedContentPages.map((definition) => {
              const page = getPage(definition.slug);
              const status = page?.status || "draft";
              return (
                <article
                  key={definition.slug}
                  className="flex flex-col rounded-xl border border-admin-gray-200 bg-admin-white p-5 shadow-sm dark:border-admin-gray-700 dark:bg-admin-gray-800"
                >
                  <div className="flex items-start gap-3">
                    <span className="rounded-lg bg-blue-50 p-2 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      <FileText size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-admin-gray-900 dark:text-admin-white">
                        {definition.title}
                      </h2>
                      <p className="mt-1 break-all text-sm text-admin-gray-500 dark:text-admin-gray-400">
                        {definition.href}
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        status === "published"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {status === "published" ? "Published" : "Draft"}
                    </span>
                    <div className="flex gap-2">
                      {status === "published" && (
                        <Link
                          href={definition.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Preview ${definition.title}`}
                          className="rounded-lg p-2 text-admin-gray-500 hover:bg-admin-gray-100 dark:hover:bg-admin-gray-700"
                        >
                          <ExternalLink size={17} />
                        </Link>
                      )}
                      <Link
                        href={`/admin/cms/pages/${definition.slug}`}
                        aria-label={`Edit ${definition.title}`}
                        className="rounded-lg p-2 text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-900/20"
                      >
                        <Pencil size={17} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && pages.some((page) => !page.isSystem) && (
          <p className="text-sm text-admin-gray-500">
            Older custom CMS records are kept in storage but are not part of the fixed page editors.
          </p>
        )}
      </section>
    </>
  );
}
