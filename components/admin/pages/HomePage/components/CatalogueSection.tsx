import React from "react";
import {
  PhotoIcon,
  ArrowUpTrayIcon,
  TagIcon,
  SparklesIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  ChartBarIcon,
  StarIcon,
  CursorArrowRaysIcon,
  SwatchIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarSolid } from "@heroicons/react/24/solid";
import { useHomePageContext } from "./HomePageContext";

/* ---------------------------------------------------------------- */
/* Small building blocks                                             */
/* ---------------------------------------------------------------- */

const Field: React.FC<{
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
  textClass: string;
  hintClass: string;
}> = ({
  label,
  htmlFor,
  hint,
  required,
  children,
  className,
  textClass,
  hintClass,
}) => (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${textClass}`}
      >
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>
      {children}
      {hint && <p className={`mt-1.5 text-[11px] ${hintClass}`}>{hint}</p>}
    </div>
  );

const SectionCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
  children: React.ReactNode;
}> = ({ icon, title, subtitle, badge, children }) => (
  <div className="rounded-2xl border border-orange-500/15 bg-gradient-to-br from-orange-50/60 via-slate-50/80 to-cyan-50/50 p-5 sm:p-6 dark:border-slate-800 dark:from-orange-950/15 dark:via-slate-900/55 dark:to-cyan-950/15">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-cyan-500 text-white shadow-sm">
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {badge && (
        <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
          {badge}
        </span>
      )}
    </div>
    {children}
  </div>
);

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const CatalogueSection: React.FC = () => {
  const {
    activeSidebarTab,
    formData,
    handleImageUpload,
    imagePreview,
    imagePreviewField,
    setFormData,
    setHasChanges,
    theme,
    uploadingImage,
  } = useHomePageContext();

  if (activeSidebarTab !== "catalogue") return null;

  const inputCls =
    "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 shadow-2xs focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-900 dark:text-white transition";
  const cardCls = `${theme.cardBg || "bg-white dark:bg-slate-900"} overflow-hidden rounded-2xl border ${theme.border || "border-slate-200 dark:border-slate-800"
    } shadow-md transition-colors`;
  const textCls = theme.text || "text-slate-900 dark:text-white";
  const subtextCls =
    theme.textSecondary || "text-slate-500 dark:text-slate-400";

  const section = formData.catalogueSection;

  const previewSrc =
    imagePreviewField === "catalogueImage" && imagePreview
      ? imagePreview
      : section.image;

  /* ---------- update helpers ---------- */
  const update = (patch: Partial<typeof section>) => {
    setFormData((prev) => ({
      ...prev,
      catalogueSection: { ...prev.catalogueSection, ...patch },
    }));
    setHasChanges(true);
  };

  const updateBtn = (
    which: "primaryBtn" | "secondaryBtn",
    patch: Partial<{ text: string; url: string }>
  ) => {
    setFormData((prev) => ({
      ...prev,
      catalogueSection: {
        ...prev.catalogueSection,
        [which]: { ...prev.catalogueSection[which], ...patch },
      },
    }));
    setHasChanges(true);
  };

  const updateStats = (patch: Partial<typeof section.stats>) => {
    setFormData((prev) => ({
      ...prev,
      catalogueSection: {
        ...prev.catalogueSection,
        stats: { ...prev.catalogueSection.stats, ...patch },
      },
    }));
    setHasChanges(true);
  };

  const ratingNumber = Number(section.stats.rating) || 0;

  return (
    <section className={cardCls}>
      {/* Colorful Gaming + Sports Header */}
      <header className="flex flex-col gap-3 border-b border-orange-500/15 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 sm:flex-row sm:items-center sm:justify-between dark:from-orange-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15 md:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
            <SwatchIcon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-xl font-extrabold tracking-tight ${textCls}`}>
                Catalogue &amp; CTA
              </h2>
              <span className="hidden rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline-block">
                Storefront Finale
              </span>
            </div>
            <p className={`mt-0.5 text-xs sm:text-sm ${subtextCls}`}>
              Closing shop-the-catalogue block with hero artwork, CTAs &amp; proof stats.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-violet-500/25 bg-white px-3.5 py-1.5 text-xs font-bold text-violet-700 shadow-2xs dark:bg-slate-900 dark:text-violet-300 sm:self-auto">
          <SparklesIcon className="h-4 w-4 text-orange-500" />
          CTA + Stats
        </span>
      </header>

      <div className="space-y-8 p-6 md:p-8">
        {/* Content + image */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Image */}
          <div className="lg:col-span-5 space-y-2">
            <label
              htmlFor="catalogue-hero-upload"
              className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${textCls}`}
            >
              Hero Image
            </label>
            <label
              htmlFor="catalogue-hero-upload"
              className={`flex min-h-[240px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-orange-400/70 bg-white text-center shadow-2xs transition-all hover:border-orange-500 hover:bg-orange-50/30 dark:border-slate-700 dark:bg-slate-900 ${uploadingImage ? "pointer-events-none opacity-60" : ""
                }`}
            >
              {uploadingImage ? (
                <div className="flex flex-col items-center gap-2 px-4 py-10">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
                  <span className={`text-xs font-semibold ${subtextCls}`}>
                    Uploading…
                  </span>
                </div>
              ) : previewSrc ? (
                <div className="relative h-full w-full">
                  <img
                    src={previewSrc}
                    alt="Catalogue"
                    className="h-60 w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/55 via-transparent to-transparent pb-3 opacity-0 transition hover:opacity-100">
                    <span className="rounded-lg bg-slate-900/85 px-3 py-1 text-[11px] font-bold text-white">
                      Click to replace image
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 py-10">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/15 to-cyan-500/15 text-orange-600 dark:text-orange-400">
                    <ArrowUpTrayIcon className="h-5 w-5" />
                  </div>
                  <span className={`text-sm font-bold ${textCls}`}>
                    Click to upload banner
                  </span>
                  <span className={`text-[11px] ${subtextCls}`}>
                    JPG, PNG, GIF, or WEBP · 16:9 recommended
                  </span>
                </div>
              )}
              <input
                id="catalogue-hero-upload"
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={(e) => handleImageUpload(e, "catalogueImage")}
                className="sr-only"
                disabled={!!uploadingImage}
              />
            </label>
          </div>

          {/* Text content */}
          <div className="space-y-4 lg:col-span-7">
            <Field
              label="Badge"
              htmlFor="catalogue-badge"
              hint="Small label displayed above the main title."
              textClass={textCls}
              hintClass={subtextCls}
            >
              <div className="relative flex items-center">
                <TagIcon className="pointer-events-none absolute left-3.5 h-4 w-4 shrink-0 text-orange-500" />
                <input
                  id="catalogue-badge"
                  type="text"
                  placeholder="e.g., ALL ACCESS GEAR"
                  value={section.badge}
                  onChange={(e) => update({ badge: e.target.value })}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Main Title"
                htmlFor="catalogue-title"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="catalogue-title"
                  type="text"
                  placeholder="e.g., Level Up Your"
                  value={section.title}
                  onChange={(e) => update({ title: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field
                label="Colored Title"
                htmlFor="catalogue-colored-title"
                hint="Highlighted accent portion of the heading."
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="catalogue-colored-title"
                  type="text"
                  placeholder="e.g., Setup & Gains"
                  value={section.coloredTitle}
                  onChange={(e) => update({ coloredTitle: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>

            <Field
              label="Description"
              htmlFor="catalogue-description"
              textClass={textCls}
              hintClass={subtextCls}
            >
              <div className="relative">
                <DocumentTextIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <textarea
                  id="catalogue-description"
                  placeholder="Write a punchy summary of your gaming accessories, gym equipment & sports catalogue…"
                  value={section.description}
                  onChange={(e) => update({ description: e.target.value })}
                  rows={4}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </Field>
          </div>
        </div>

        {/* Buttons */}
        <SectionCard
          icon={<CursorArrowRaysIcon className="h-4 w-4" />}
          title="Call-to-Action Buttons"
          subtitle="Primary and secondary action links under the description."
          badge="2 Actions"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Primary */}
            <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Primary Button
                </p>
                <span className="rounded-full bg-gradient-to-r from-orange-500 to-emerald-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                  Filled
                </span>
              </div>
              <Field
                label="Text"
                htmlFor="primary-btn-text"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="primary-btn-text"
                  type="text"
                  placeholder="e.g., Shop the catalogue"
                  value={section.primaryBtn.text}
                  onChange={(e) =>
                    updateBtn("primaryBtn", { text: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field
                label="URL"
                htmlFor="primary-btn-url"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <div className="relative flex items-center">
                  <ArrowRightIcon className="pointer-events-none absolute left-3.5 h-4 w-4 shrink-0 text-orange-500" />
                  <input
                    id="primary-btn-url"
                    type="text"
                    placeholder="e.g., /shop"
                    value={section.primaryBtn.url}
                    onChange={(e) =>
                      updateBtn("primaryBtn", { url: e.target.value })
                    }
                    className={`${inputCls} pl-10`}
                  />
                </div>
              </Field>
            </div>

            {/* Secondary */}
            <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Secondary Button
                </p>
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                  Outline
                </span>
              </div>
              <Field
                label="Text"
                htmlFor="secondary-btn-text"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="secondary-btn-text"
                  type="text"
                  placeholder="e.g., Learn more"
                  value={section.secondaryBtn.text}
                  onChange={(e) =>
                    updateBtn("secondaryBtn", { text: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field
                label="URL"
                htmlFor="secondary-btn-url"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <div className="relative flex items-center">
                  <ArrowRightIcon className="pointer-events-none absolute left-3.5 h-4 w-4 shrink-0 text-cyan-500" />
                  <input
                    id="secondary-btn-url"
                    type="text"
                    placeholder="e.g., /about"
                    value={section.secondaryBtn.url}
                    onChange={(e) =>
                      updateBtn("secondaryBtn", { url: e.target.value })
                    }
                    className={`${inputCls} pl-10`}
                  />
                </div>
              </Field>
            </div>
          </div>
        </SectionCard>

        {/* Stats */}
        <SectionCard
          icon={<ChartBarIcon className="h-4 w-4" />}
          title="Social Proof"
          subtitle="Customer trust metrics displayed beneath the CTA buttons."
          badge="Trust Metrics"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Customer Count"
              htmlFor="stats-customer-count"
              hint="Any format, e.g. 10K+ or 25,000+."
              textClass={textCls}
              hintClass={subtextCls}
            >
              <input
                id="stats-customer-count"
                type="text"
                placeholder="e.g., 15K+"
                value={section.stats.customerCount}
                onChange={(e) => updateStats({ customerCount: e.target.value })}
                className={inputCls}
              />
            </Field>

            <Field
              label="Rating"
              htmlFor="stats-rating"
              hint="0–5 stars, one decimal place."
              textClass={textCls}
              hintClass={subtextCls}
            >
              <div className="flex items-center gap-2.5">
                <input
                  id="stats-rating"
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={Number.isFinite(ratingNumber) ? ratingNumber : ""}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const parsed = raw === "" ? 0 : parseFloat(raw);
                    updateStats({
                      rating: (Number.isFinite(parsed) ? parsed : 0) as any,
                    });
                  }}
                  className={`${inputCls} flex-1`}
                />
                <span className="flex shrink-0 items-center gap-0.5 rounded-xl border border-amber-300/70 bg-amber-50 px-2.5 py-2 text-xs font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  {Array.from({ length: 5 }).map((_, i) =>
                    i < Math.round(ratingNumber) ? (
                      <StarSolid key={i} className="h-3.5 w-3.5" />
                    ) : (
                      <StarIcon key={i} className="h-3.5 w-3.5" />
                    )
                  )}
                  <span className="ml-1 tabular-nums">
                    {ratingNumber.toFixed(1)}
                  </span>
                </span>
              </div>
            </Field>
          </div>
        </SectionCard>

        {/* Live preview */}
        <div className="rounded-2xl border border-orange-500/15 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PhotoIcon className="h-4 w-4 text-orange-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Live Preview
              </h3>
            </div>
            <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-bold text-orange-600 dark:text-orange-400">
              Storefront View
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-orange-50/50 via-white to-cyan-50/40 dark:border-slate-800 dark:from-slate-800/80 dark:to-slate-900">
            <div className="grid grid-cols-1 items-center gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div>
                {previewSrc ? (
                  <img
                    src={previewSrc}
                    alt="Catalogue preview"
                    className="aspect-video w-full rounded-xl object-cover shadow-sm"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <PhotoIcon className="h-8 w-8" />
                  </div>
                )}
              </div>

              <div>
                {section.badge && (
                  <span className="inline-block rounded-full bg-gradient-to-r from-orange-500 to-cyan-500 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-2xs">
                    {section.badge}
                  </span>
                )}
                <h4 className="mt-2.5 text-xl font-extrabold leading-tight text-slate-900 dark:text-white">
                  {section.title}{" "}
                  <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">
                    {section.coloredTitle}
                  </span>
                </h4>
                {section.description && (
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">
                    {section.description}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {section.primaryBtn.text && (
                    <button
                      type="button"
                      className="rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-sm"
                    >
                      {section.primaryBtn.text}
                    </button>
                  )}
                  {section.secondaryBtn.text && (
                    <button
                      type="button"
                      className="rounded-xl border border-cyan-500/30 bg-white/80 px-4 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {section.secondaryBtn.text}
                    </button>
                  )}
                </div>

                {(section.stats.customerCount || ratingNumber > 0) && (
                  <div className="mt-4 flex items-center gap-4 border-t border-slate-200/80 pt-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    {section.stats.customerCount && (
                      <span>
                        <strong className="text-slate-900 dark:text-white">
                          {section.stats.customerCount}
                        </strong>{" "}
                        customers
                      </span>
                    )}
                    {ratingNumber > 0 && (
                      <span className="flex items-center gap-1">
                        <StarSolid className="h-3.5 w-3.5 text-amber-500" />
                        <strong className="text-slate-900 dark:text-white">
                          {ratingNumber.toFixed(1)}
                        </strong>{" "}
                        rating
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CatalogueSection;