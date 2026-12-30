"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../app/contexts/languageContext";
import {
  contentPageService,
  type PublicContentPage as PublicPage,
} from "@/services/admin/contentPage.service";

interface PublicContentPageProps {
  slug: string;
}

export default function PublicContentPage({ slug }: PublicContentPageProps) {
  const { t } = useLanguage();
  const [page, setPage] = useState<PublicPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setPage(null);
    setError("");
    setLoading(true);

    contentPageService
      .getPublished(slug)
      .then((result) => {
        if (active) setPage(result);
      })
      .catch((fetchError: unknown) => {
        console.error("Information page fetch failed:", fetchError);
        if (active) {
          setError(
            fetchError instanceof Error && fetchError.message === "Page not found"
              ? "This page could not be found."
              : "Content could not be loaded. Please try again later.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!page) return;
    const previousTitle = document.title;
    const existingDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    const previousDescription = existingDescription?.content;
    const createdDescription =
      !existingDescription && Boolean(page.metaDescription);
    const description = existingDescription || (createdDescription
      ? document.createElement("meta")
      : null);

    document.title = page.metaTitle || page.title;
    if (description && page.metaDescription) {
      description.name = "description";
      description.content = page.metaDescription;
      if (createdDescription) document.head.appendChild(description);
    }

    return () => {
      document.title = previousTitle;
      if (existingDescription && previousDescription !== undefined) {
        existingDescription.content = previousDescription;
      } else if (createdDescription) {
        description?.remove();
      }
    };
  }, [page]);

  return (
    <>
      <main className="mx-auto min-h-[60vh] max-w-7xl bg-white px-4 py-12 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 sm:px-6">
        <Link href="/" className="mb-5 inline-block text-sm text-purple-700 hover:text-purple-800 dark:text-purple-300 dark:hover:text-purple-200">
          {t("Home")}
        </Link>
        {loading ? (
          <p className="text-slate-500 dark:text-gray-400">Loading...</p>
        ) : error ? (
          <div className="text-center text-slate-900 dark:text-white">
            <h1 className="text-3xl font-bold">{error}</h1>
            <Link href="/" className="mt-5 inline-block text-purple-700 hover:text-purple-800 dark:text-purple-300 dark:hover:text-purple-200">
              {t("Return home")}
            </Link>
          </div>
        ) : page ? (
          <>
            <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">{t(page.title)}</h1>
            {page.status === "published" && page.content.trim() ? (
              <article
                className="leading-7 text-slate-700 dark:text-gray-300 [&_a]:text-purple-700 [&_a]:underline dark:[&_a]:text-purple-300 [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-purple-400 [&_blockquote]:pl-4 [&_h1]:mb-4 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-xl [&_h3]:font-semibold [&_li]:ml-6 [&_ol]:my-3 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:my-3 [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            ) : (
              <p className="text-slate-600 dark:text-gray-400">This page has not been published yet.</p>
            )}
          </>
        ) : null}
      </main>

    </>
  );
}
