"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FileText,
  LayoutTemplate,
  Pencil,
  Globe,
  CheckCircle,
  FileEdit,
  AlertCircle,
  Loader2,
} from "lucide-react";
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
      <PageMeta title="Website Pages | GamersBD Admin" description="Manage customer-facing website pages" />

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">
          
          {/* Header */}
          <header className="mb-8">
            <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Globe className="h-3.5 w-3.5" />
              Content Management
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Website Pages
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
              Each customer-facing page has its own editor and API. Policy pages use the rich-text editor; About Us has an ordered section editor.
            </p>
          </header>

          {/* Content Grid */}
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              
              {/* About Us Card (Special) */}
              <article className="group flex flex-col overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-violet-500/30 dark:bg-slate-900">
                <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 to-purple-500" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                      <LayoutTemplate size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-slate-900 dark:text-white">
                        About Us
                      </h2>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {aboutPage?.sections.length || 7} editable sections
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 ring-1 ring-inset ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300">
                        Section-based
                      </span>
                      <div className="flex items-center gap-1">
                        <Link
                          href="/about"
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Preview About Us"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                          title="Preview page"
                        >
                          <ExternalLink size={16} />
                        </Link>
                        <Link
                          href="/admin/cms/pages/about-us"
                          aria-label="Edit About Us"
                          className="rounded-lg p-2 text-violet-600 transition hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-500/10"
                          title="Edit page"
                        >
                          <Pencil size={16} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {/* Policy Pages */}
              {fixedContentPages.map((definition) => {
                const page = getPage(definition.slug);
                const status = page?.status || "draft";
                const isPublished = status === "published";

                return (
                  <article
                    key={definition.slug}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                          <FileText size={20} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h2 className="font-semibold text-slate-900 dark:text-white">
                            {definition.title}
                          </h2>
                          <p className="mt-1 break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {definition.href}
                          </p>
                        </div>
                      </div>

                      <div className="mt-auto pt-5">
                        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                              isPublished
                                ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                                : "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300"
                            }`}
                          >
                            {isPublished ? (
                              <CheckCircle className="h-3 w-3" />
                            ) : (
                              <FileEdit className="h-3 w-3" />
                            )}
                            {isPublished ? "Published" : "Draft"}
                          </span>
                          
                          <div className="flex items-center gap-1">
                            {isPublished && (
                              <Link
                                href={definition.href}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Preview ${definition.title}`}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                title="Preview page"
                              >
                                <ExternalLink size={16} />
                              </Link>
                            )}
                            <Link
                              href={`/admin/cms/pages/${definition.slug}`}
                              aria-label={`Edit ${definition.title}`}
                              className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                              title="Edit page"
                            >
                              <Pencil size={16} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Notice for legacy pages */}
          {!loading && pages.some((page) => !page.isSystem) && (
            <div className="mt-8 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-none text-slate-400" />
              Older custom CMS records are kept in storage but are not part of the fixed page editors.
            </div>
          )}
        </div>
      </div>
    </>
  );
}