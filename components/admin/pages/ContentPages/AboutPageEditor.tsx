"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Plus,
  Trash2,
  ImageIcon,
  UploadCloud,
  Loader2,
  Eye,
  EyeOff,
  LayoutTemplate,
  Save,
  Send,
  Globe,
  Sparkles,
  MousePointerClick,
  Type,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import {
  aboutPageService,
  type AboutPage,
  type AboutSection,
} from "@/services/admin/aboutPage.service";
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

/* ─────────────── Tiny presentational helpers ─────────────── */

const LAYOUT_OPTIONS: { value: AboutSection["layout"]; label: string }[] = [
  { value: "hero", label: "Hero" },
  { value: "split", label: "Image & text" },
  { value: "center", label: "Centered" },
  { value: "cta", label: "Call to action" },
];

function InputBase(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-400 ${props.className ?? ""
        }`}
    />
  );
}

function TextAreaBase(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-400 ${props.className ?? ""
        }`}
    />
  );
}

function FieldLabel({
  children,
  icon,
  htmlFor,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
    >
      {icon && <span className="text-slate-400 dark:text-slate-500">{icon}</span>}
      {children}
    </label>
  );
}

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {children}
    </div>
  );
}

function SectionSkeleton() {
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3.5 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700/60" />
            </div>
          ))}
        </div>
      </Card>
      {[0, 1].map((i) => (
        <Card key={i} className="space-y-4 p-5">
          <div className="h-6 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((j) => (
              <div key={j} className="space-y-2">
                <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-10 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700/60" />
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ─────────────── Main component ─────────────── */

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
      toast.error(
        error instanceof Error ? error.message : "Could not load About Us.",
      );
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
            .map((section, sectionIndex) => ({
              ...section,
              order: sectionIndex + 1,
            })),
        }
        : current,
    );
  };

  const addSection = () => {
    setPage((current) =>
      current && current.sections.length < 20
        ? {
          ...current,
          sections: [
            ...current.sections,
            createSection(current.sections.length + 1),
          ],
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
      toast.error(
        error instanceof Error ? error.message : "Image upload failed.",
      );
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
      !page.sections.some(
        (section) => section.enabled && section.layout === "hero",
      )
    ) {
      toast.error("Published About Us must have an enabled hero section.");
      return;
    }

    setSaving(true);
    try {
      const saved = await aboutPageService.save(token, page);
      setPage(saved);
      toast.success(
        saved.status === "published"
          ? "About Us published."
          : "About Us draft saved.",
      );
    } catch (error) {
      console.error("Could not save About Us:", error);
      toast.error(
        error instanceof Error ? error.message : "Could not save About Us.",
      );
    } finally {
      setSaving(false);
    }
  };

  const hasEnabledHero =
    page?.sections.some((s) => s.enabled && s.layout === "hero") ?? false;
  const isPublished = page?.status === "published";

  return (
    <>
      <PageMeta
        title="About Us | Admin"
        description="Manage the About Us sections"
      />

      <section className="mx-auto container space-y-6 pb-24">
        {/* ── Header ── */}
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
                About Us
              </h1>
              {page && (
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
              )}
            </div>
            <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
              Edit, reorder and publish each storefront section independently.
              This page uses its own section-based API.
            </p>
          </div>

          <Link
            href="/about"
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

        {/* ── Body ── */}
        {loading || !page ? (
          loading ? (
            <SectionSkeleton />
          ) : (
            <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <div>
                <p className="font-semibold">Content unavailable</p>
                <p className="text-sm opacity-80">
                  About Us content could not be loaded.
                </p>
              </div>
            </Card>
          )
        ) : (
          <>
            {/* ── Page settings ── */}
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Globe className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Page settings
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <FieldLabel htmlFor="page-title">Page title</FieldLabel>
                  <InputBase
                    id="page-title"
                    value={page.title}
                    maxLength={120}
                    placeholder="About Us"
                    onChange={(e) =>
                      setPage({ ...page, title: e.target.value })
                    }
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="meta-title">SEO title</FieldLabel>
                  <InputBase
                    id="meta-title"
                    value={page.metaTitle}
                    maxLength={120}
                    placeholder="Meta title for search engines"
                    onChange={(e) =>
                      setPage({ ...page, metaTitle: e.target.value })
                    }
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="meta-desc">SEO description</FieldLabel>
                  <InputBase
                    id="meta-desc"
                    value={page.metaDescription}
                    maxLength={320}
                    placeholder="Meta description for search engines"
                    onChange={(e) =>
                      setPage({ ...page, metaDescription: e.target.value })
                    }
                  />
                </div>
              </div>
            </Card>

            {/* ── Section toolbar ── */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <LayoutTemplate className="h-4 w-4 text-slate-400" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {page.sections.length}
                  </span>{" "}
                  / 20 sections
                </p>
                {isPublished && !hasEnabledHero && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
                    <AlertCircle className="h-3 w-3" />
                    Hero required to publish
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={addSection}
                disabled={page.sections.length >= 20}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900"
              >
                <Plus size={17} />
                Add section
              </button>
            </div>

            {/* ── Section list ── */}
            <div className="space-y-4">
              {page.sections.length === 0 && (
                <Card className="flex flex-col items-center justify-center gap-3 p-10 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500">
                    <LayoutTemplate className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      No sections yet
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Add your first section to start building the About Us
                      page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addSection}
                    className="mt-2 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    <Plus size={16} />
                    Add first section
                  </button>
                </Card>
              )}

              {page.sections.map((section, index) => (
                <SectionCard
                  key={section.id}
                  section={section}
                  index={index}
                  total={page.sections.length}
                  uploading={uploading}
                  onUpdate={(patch) => updateSection(index, patch)}
                  onMove={(offset) => moveSection(index, offset)}
                  onRemove={() => removeSection(index)}
                  onUpload={(event) => void handleImageUpload(index, event)}
                />
              ))}
            </div>

            {/* ── Sticky save bar ── */}
            <div className="sticky bottom-4 z-10">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur-xl dark:border-slate-700 dark:bg-slate-800/95">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    Status
                    <select
                      value={page.status}
                      onChange={(e) =>
                        setPage({
                          ...page,
                          status: e.target.value as AboutPage["status"],
                        })
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => void savePage()}
                  disabled={saving || uploading !== null}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-800"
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
          </>
        )}
      </section>
    </>
  );
}

/* ─────────────── Section card ─────────────── */

function SectionCard({
  section,
  index,
  total,
  uploading,
  onUpdate,
  onMove,
  onRemove,
  onUpload,
}: {
  section: AboutSection;
  index: number;
  total: number;
  uploading: number | null;
  onUpdate: (patch: Partial<AboutSection>) => void;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const isUploading = uploading === index;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600">
      {/* Section header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/60 px-5 py-3.5 dark:border-slate-700 dark:bg-slate-900/30">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
            {index + 1}
          </span>
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Section {index + 1}
          </h2>
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            {section.layout}
          </span>
          {!section.enabled && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <EyeOff className="h-3 w-3" />
              Hidden
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Move section ${index + 1} up`}
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ArrowUp size={16} />
          </button>
          <button
            type="button"
            aria-label={`Move section ${index + 1} down`}
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ArrowDown size={16} />
          </button>
          <button
            type="button"
            aria-label={`Remove section ${index + 1}`}
            onClick={onRemove}
            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="space-y-5 p-5">
        {/* Row: Layout + Enabled */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-1">
            <FieldLabel htmlFor={`layout-${index}`} icon={<LayoutTemplate className="h-3.5 w-3.5" />}>
              Layout
            </FieldLabel>
            <select
              id={`layout-${index}`}
              value={section.layout}
              onChange={(e) =>
                onUpdate({ layout: e.target.value as AboutSection["layout"] })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            >
              {LAYOUT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <FieldLabel>Visibility</FieldLabel>
            <label
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm transition ${section.enabled
                  ? "border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                  : "border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-700/50"
                }`}
            >
              <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                {section.enabled ? (
                  <Eye className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <EyeOff className="h-4 w-4 text-slate-400" />
                )}
                {section.enabled
                  ? "Visible on storefront"
                  : "Hidden from storefront"}
              </span>
              <span className="relative inline-flex h-5 w-9 flex-shrink-0 items-center">
                <input
                  type="checkbox"
                  checked={section.enabled}
                  onChange={(e) => onUpdate({ enabled: e.target.checked })}
                  className="peer sr-only"
                />
                <span className="absolute inset-0 rounded-full bg-slate-300 transition peer-checked:bg-emerald-500 dark:bg-slate-600" />
                <span className="absolute left-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
              </span>
            </label>
          </div>
        </div>

        {/* Row: Eyebrow + Title */}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <FieldLabel htmlFor={`eyebrow-${index}`}>
              Eyebrow
            </FieldLabel>
            <InputBase
              id={`eyebrow-${index}`}
              value={section.eyebrow}
              maxLength={80}
              placeholder="A short kicker line"
              onChange={(e) => onUpdate({ eyebrow: e.target.value })}
            />
          </div>
          <div>
            <FieldLabel htmlFor={`title-${index}`} icon={<Type className="h-3.5 w-3.5" />}>
              Section title
            </FieldLabel>
            <InputBase
              id={`title-${index}`}
              value={section.title}
              maxLength={160}
              placeholder="Section heading"
              onChange={(e) => onUpdate({ title: e.target.value })}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <FieldLabel htmlFor={`desc-${index}`}>Description</FieldLabel>
          <TextAreaBase
            id={`desc-${index}`}
            value={section.description}
            maxLength={2000}
            rows={4}
            placeholder="Write the body copy for this section…"
            onChange={(e) => onUpdate({ description: e.target.value })}
          />
          <div className="mt-1 flex justify-end text-xs text-slate-400">
            {section.description.length} / 2000
          </div>
        </div>

        {/* Image section */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700 dark:bg-slate-900/20">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <ImageIcon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            Image
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel htmlFor={`img-${index}`}>Image URL</FieldLabel>
              <InputBase
                id={`img-${index}`}
                value={section.image}
                maxLength={2048}
                placeholder="/images/…"
                onChange={(e) => onUpdate({ image: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel htmlFor={`alt-${index}`}>
                Image description (alt)
              </FieldLabel>
              <InputBase
                id={`alt-${index}`}
                value={section.imageAlt}
                maxLength={200}
                placeholder="Describe the image for accessibility"
                onChange={(e) => onUpdate({ imageAlt: e.target.value })}
              />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <label
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:bg-brand-500/5 ${isUploading ? "cursor-wait opacity-60" : ""
                }`}
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin text-brand-600 dark:text-brand-400" />
              ) : (
                <UploadCloud className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              )}
              {isUploading ? "Uploading…" : "Upload image"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={onUpload}
                disabled={uploading !== null}
                className="sr-only"
              />
            </label>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              JPG, PNG, GIF, or WebP
            </span>
          </div>

          {section.image && (
            <div className="relative mt-3 h-44 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
              <Image
                src={section.image}
                alt={section.imageAlt || "Section image"}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain"
              />
            </div>
          )}
        </div>

        {/* Button row */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700 dark:bg-slate-900/20">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <MousePointerClick className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            Call to action{" "}
            <span className="text-xs font-normal text-slate-400">
              (optional)
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel htmlFor={`btn-text-${index}`}>
                Button label
              </FieldLabel>
              <InputBase
                id={`btn-text-${index}`}
                value={section.buttonText}
                maxLength={80}
                placeholder="Learn more"
                onChange={(e) => onUpdate({ buttonText: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel htmlFor={`btn-url-${index}`}>Button URL</FieldLabel>
              <InputBase
                id={`btn-url-${index}`}
                value={section.buttonUrl}
                maxLength={2048}
                placeholder="/gaming"
                onChange={(e) => onUpdate({ buttonUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}