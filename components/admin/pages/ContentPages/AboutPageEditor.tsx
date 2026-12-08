"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { aboutPageService, type AboutPage, type AboutSection } from "@/services/admin/aboutPage.service";
import { uploadImage } from "@/services/imageUpload.service";

const createSection = (order: number): AboutSection => ({
  id: `about-section-${Date.now()}`,
  layout: "split",
  enabled: true,
  order,
  eyebrow: "",
  title: "New section",
  description: "",
  image: "",
  imageAlt: "",
  buttonText: "",
  buttonUrl: "",
});

export default function AboutPageEditor() {
  const { token, isLoading: authLoading } = useAuth();
  const [page, setPage] = useState<AboutPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      setPage(await aboutPageService.get(token || undefined));
    } catch (error) {
      console.error("Could not load About Us editor:", error);
      toast.error(error instanceof Error ? error.message : "Could not load About Us.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading) void loadPage();
  }, [authLoading, loadPage]);

  const updateSection = (index: number, patch: Partial<AboutSection>) => {
    setPage((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section, sectionIndex) =>
              sectionIndex === index ? { ...section, ...patch } : section,
            ),
          }
        : current,
    );
  };

  const moveSection = (index: number, offset: -1 | 1) => {
    setPage((current) => {
      if (!current) return current;
      const sections = [...current.sections];
      const target = index + offset;
      if (target < 0 || target >= sections.length) return current;
      [sections[index], sections[target]] = [sections[target], sections[index]];
      return {
        ...current,
        sections: sections.map((section, sectionIndex) => ({
          ...section,
          order: sectionIndex + 1,
        })),
      };
    });
  };

  const removeSection = (index: number) => {
    setPage((current) =>
      current
        ? {
            ...current,
            sections: current.sections
              .filter((_, sectionIndex) => sectionIndex !== index)
              .map((section, sectionIndex) => ({ ...section, order: sectionIndex + 1 })),
          }
        : current,
    );
  };

  const handleImageUpload = async (
    index: number,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !token) {
      if (file) toast.error("Please sign in again to upload an image.");
      return;
    }

    setUploading(index);
    try {
      const image = await uploadImage(file, token);
      updateSection(index, { image });
      toast.success("Section image uploaded.");
    } catch (error) {
      console.error("Could not upload About Us section image:", error);
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const savePage = async () => {
    if (!page) return;
    if (!token) {
      toast.error("Please sign in again to manage About Us.");
      return;
    }
    if (
      page.status === "published" &&
      !page.sections.some((section) => section.enabled && section.layout === "hero")
    ) {
      toast.error("Published About Us must have an enabled hero section.");
      return;
    }

    setSaving(true);
    try {
      const saved = await aboutPageService.save(token, page);
      setPage(saved);
      toast.success(saved.status === "published" ? "About Us published." : "About Us draft saved.");
    } catch (error) {
      console.error("Could not save About Us:", error);
      toast.error(error instanceof Error ? error.message : "Could not save About Us.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageMeta title="About Us | Admin" description="Manage the About Us sections" />
      <PageBreadcrumb pageTitle="About Us" />

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link
              href="/admin/cms/pages"
              className="mb-2 inline-flex items-center gap-2 text-sm text-admin-gray-500 hover:text-admin-gray-900 dark:hover:text-admin-white"
            >
              <ArrowLeft size={16} />
              Website Pages
            </Link>
            <h1 className="text-2xl font-semibold text-admin-gray-900 dark:text-admin-white">
              About Us — sections
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-admin-gray-500 dark:text-admin-gray-400">
              Edit, reorder and publish each storefront section independently. This page uses its own section-based API.
            </p>
          </div>
          <Link
            href="/about"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-admin-gray-300 px-3 py-2 text-sm font-medium text-admin-gray-700 hover:bg-admin-gray-50 dark:border-admin-gray-600 dark:text-admin-gray-200 dark:hover:bg-admin-gray-700"
          >
            Preview page
            <ExternalLink size={16} />
          </Link>
        </div>

        {loading || !page ? (
          <div className="rounded-xl border border-admin-gray-200 bg-admin-white p-10 text-center text-admin-gray-500 dark:border-admin-gray-700 dark:bg-admin-gray-800">
            {loading ? "Loading About Us sections..." : "About Us content is unavailable."}
          </div>
        ) : (
          <>
            <div className="grid gap-4 rounded-xl border border-admin-gray-200 bg-admin-white p-5 dark:border-admin-gray-700 dark:bg-admin-gray-800 md:grid-cols-3">
              <label className="space-y-1.5">
                <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Page title</span>
                <input
                  value={page.title}
                  maxLength={120}
                  onChange={(event) => setPage({ ...page, title: event.target.value })}
                  className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">SEO title</span>
                <input
                  value={page.metaTitle}
                  maxLength={120}
                  onChange={(event) => setPage({ ...page, metaTitle: event.target.value })}
                  className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                />
              </label>
              <label className="space-y-1.5">
                <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">SEO description</span>
                <input
                  value={page.metaDescription}
                  maxLength={320}
                  onChange={(event) => setPage({ ...page, metaDescription: event.target.value })}
                  className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-admin-gray-500">
                {page.sections.length} / 20 sections. Drag-free ordering controls are available on every section.
              </p>
              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    current && current.sections.length < 20
                      ? { ...current, sections: [...current.sections, createSection(current.sections.length + 1)] }
                      : current,
                  )
                }
                disabled={page.sections.length >= 20}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Plus size={17} />
                Add section
              </button>
            </div>

            <div className="space-y-4">
              {page.sections.map((section, index) => (
                <article
                  key={section.id}
                  className="space-y-4 rounded-xl border border-admin-gray-200 bg-admin-white p-5 dark:border-admin-gray-700 dark:bg-admin-gray-800"
                >
                  <header className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-admin-gray-900 dark:text-admin-white">
                        Section {index + 1}
                      </h2>
                      <span className="rounded-full bg-admin-gray-100 px-2 py-1 text-xs capitalize text-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-gray-300">
                        {section.layout}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move section ${index + 1} up`}
                        onClick={() => moveSection(index, -1)}
                        disabled={index === 0}
                        className="rounded p-2 text-admin-gray-600 hover:bg-admin-gray-100 disabled:opacity-40 dark:text-admin-gray-300 dark:hover:bg-admin-gray-700"
                      >
                        <ArrowUp size={17} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move section ${index + 1} down`}
                        onClick={() => moveSection(index, 1)}
                        disabled={index === page.sections.length - 1}
                        className="rounded p-2 text-admin-gray-600 hover:bg-admin-gray-100 disabled:opacity-40 dark:text-admin-gray-300 dark:hover:bg-admin-gray-700"
                      >
                        <ArrowDown size={17} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove section ${index + 1}`}
                        onClick={() => removeSection(index)}
                        className="rounded p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </header>

                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="space-y-1.5">
                      <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Layout</span>
                      <select
                        value={section.layout}
                        onChange={(event) =>
                          updateSection(index, {
                            layout: event.target.value as AboutSection["layout"],
                          })
                        }
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                      >
                        <option value="hero">Hero</option>
                        <option value="split">Image and text</option>
                        <option value="center">Centered statement</option>
                        <option value="cta">Call to action</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2 self-end pb-2 text-sm text-admin-gray-700 dark:text-admin-gray-200">
                      <input
                        type="checkbox"
                        checked={section.enabled}
                        onChange={(event) => updateSection(index, { enabled: event.target.checked })}
                      />
                      Show this section
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Eyebrow</span>
                      <input
                        value={section.eyebrow}
                        maxLength={80}
                        onChange={(event) => updateSection(index, { eyebrow: event.target.value })}
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                      />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Section title</span>
                      <input
                        value={section.title}
                        maxLength={160}
                        onChange={(event) => updateSection(index, { title: event.target.value })}
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                      />
                    </label>
                    <label className="space-y-1.5 md:col-span-2">
                      <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Description</span>
                      <textarea
                        value={section.description}
                        maxLength={2000}
                        rows={4}
                        onChange={(event) => updateSection(index, { description: event.target.value })}
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                      />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Image URL</span>
                      <input
                        value={section.image}
                        maxLength={2048}
                        onChange={(event) => updateSection(index, { image: event.target.value })}
                        placeholder="/images/..."
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                      />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Image description</span>
                      <input
                        value={section.imageAlt}
                        maxLength={200}
                        onChange={(event) => updateSection(index, { imageAlt: event.target.value })}
                        className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                      />
                    </label>
                    <label className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-300">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={(event) => void handleImageUpload(index, event)}
                        disabled={uploading !== null}
                        className="max-w-full text-xs"
                      />
                      {uploading === index ? "Uploading..." : "Upload image"}
                    </label>
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="space-y-1.5">
                        <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Button label</span>
                        <input
                          value={section.buttonText}
                          maxLength={80}
                          onChange={(event) => updateSection(index, { buttonText: event.target.value })}
                          className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                        />
                      </label>
                      <label className="space-y-1.5">
                        <span className="text-sm font-medium text-admin-gray-700 dark:text-admin-gray-200">Button URL</span>
                        <input
                          value={section.buttonUrl}
                          maxLength={2048}
                          onChange={(event) => updateSection(index, { buttonUrl: event.target.value })}
                          placeholder="/gaming"
                          className="w-full rounded-lg border border-admin-gray-300 bg-admin-white px-3 py-2 text-admin-gray-900 dark:border-admin-gray-600 dark:bg-admin-gray-700 dark:text-admin-white"
                        />
                      </label>
                    </div>
                    {section.image && (
                      <div className="relative h-40 overflow-hidden rounded-lg bg-admin-gray-100 dark:bg-admin-gray-900 md:col-span-2">
                        <Image
                          src={section.image}
                          alt={section.imageAlt}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-contain"
                        />
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-admin-gray-200 bg-admin-white p-5 dark:border-admin-gray-700 dark:bg-admin-gray-800">
              <label className="flex items-center gap-2 text-sm text-admin-gray-700 dark:text-admin-gray-200">
                Publish status
                <select
                  value={page.status}
                  onChange={(event) =>
                    setPage({ ...page, status: event.target.value as AboutPage["status"] })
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
                disabled={saving || uploading !== null}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : page.status === "published" ? "Save & Publish" : "Save Draft"}
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
}
