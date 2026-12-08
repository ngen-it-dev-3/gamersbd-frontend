import React from "react";
import {
  PhotoIcon,
  PlusIcon,
  TrashIcon,
  ArrowUpTrayIcon,
  BuildingStorefrontIcon,
} from "@heroicons/react/24/outline";
import { useHomePageContext } from "./HomePageContext";

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const PartnerLogosSection: React.FC = () => {
  const {
    activeSidebarTab,
    addPartnerLogo,
    formData,
    handleImageUpload,
    imagePreview,
    imagePreviewField,
    newPartnerLogo,
    removePartnerLogo,
    theme,
    uploadingImage,
  } = useHomePageContext();

  if (activeSidebarTab !== "partners") return null;

  const cardCls = `${theme.cardBg ?? ""} overflow-hidden rounded-2xl border ${theme.border ?? "border-slate-200/80 dark:border-slate-800"
    } shadow-md transition-colors`;
  const textCls = theme.text ?? "text-slate-900 dark:text-white";
  const subtextCls =
    theme.textSecondary ?? "text-slate-500 dark:text-slate-400";

  const previewSrc =
    imagePreviewField === "partnerLogo" && imagePreview
      ? imagePreview
      : newPartnerLogo;

  const canAdd = !!newPartnerLogo && !uploadingImage;
  const logos = formData.hero.partnerLogos;

  return (
    <section className={cardCls}>
      {/* Colorful Gaming + Sports Header */}
      <header className="flex flex-col gap-3 border-b border-orange-500/15 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 sm:flex-row sm:items-center sm:justify-between dark:from-orange-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15 md:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
            <BuildingStorefrontIcon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-xl font-extrabold tracking-tight ${textCls}`}>
                Partner Logos
              </h2>
              <span className="hidden rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline-block">
                Official Brands
              </span>
            </div>
            <p className={`mt-0.5 text-xs sm:text-sm ${subtextCls}`}>
              Trusted gaming, gear, gym &amp; sports brands featured on your homepage.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-orange-500/20 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-orange-600 shadow-xs backdrop-blur-xs dark:bg-slate-900/85 dark:text-orange-400 sm:self-auto">
          <PhotoIcon className="h-4 w-4 text-cyan-500" />
          {logos.length} {logos.length === 1 ? "Brand Logo" : "Brand Logos"}
        </span>
      </header>

      <div className="space-y-8 p-6 md:p-8">
        {/* Current logos */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className={`text-base font-bold ${textCls}`}>
              Current Logos
            </h3>
            {logos.length > 0 && (
              <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
                Hover to remove
              </span>
            )}
          </div>

          {logos.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-orange-300/60 bg-gradient-to-br from-orange-50/50 via-white/70 to-cyan-50/40 p-10 text-center dark:border-slate-700 dark:from-slate-900/60 dark:to-slate-800/40">
              <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                <BuildingStorefrontIcon className="h-6 w-6" />
              </div>
              <p className={`text-sm font-bold ${textCls}`}>
                No partner logos added yet
              </p>
              <p className={`mt-1 text-xs ${subtextCls}`}>
                Upload your first brand mark below to showcase official partners.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {logos.map((logo, index) => (
                <div
                  key={`${logo}-${index}`}
                  className="group relative flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-400/70 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-orange-500/50"
                >
                  <span className="absolute top-2 left-2 rounded-md bg-gradient-to-r from-orange-500/15 to-cyan-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-700 dark:text-orange-300">
                    #{index + 1}
                  </span>

                  <img
                    src={logo}
                    alt={`Partner ${index + 1}`}
                    className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />

                  <button
                    type="button"
                    onClick={() => removePartnerLogo(logo)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 opacity-90 shadow-xs transition hover:bg-rose-500 hover:text-white group-hover:opacity-100 dark:text-rose-300 dark:hover:bg-rose-500 dark:hover:text-white"
                    title="Remove logo"
                    aria-label={`Remove partner logo ${index + 1}`}
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add logo */}
        <div className="rounded-2xl border border-orange-500/15 bg-gradient-to-br from-orange-50/70 via-slate-50/80 to-cyan-50/60 p-5 sm:p-6 dark:border-slate-800 dark:from-orange-950/20 dark:via-slate-900/60 dark:to-cyan-950/20">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-cyan-500 text-white shadow-sm">
              <PhotoIcon className="h-4 w-4" />
            </div>
            <div>
              <h3 className={`text-base font-bold ${textCls}`}>
                Add New Logo
              </h3>
              <p className={`text-xs ${subtextCls}`}>
                Upload a clean brand mark and add it to your partner strip.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Drop zone */}
            <label
              className={`flex w-full sm:max-w-xs cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange-400/60 bg-white/85 px-5 py-6 text-center transition-all hover:border-orange-500 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/80 ${uploadingImage ? "pointer-events-none opacity-60" : ""
                }`}
            >
              {uploadingImage ? (
                <>
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
                  <span className={`text-xs font-semibold ${subtextCls}`}>
                    Uploading logo…
                  </span>
                </>
              ) : previewSrc ? (
                <>
                  <div className="flex h-16 w-full items-center justify-center rounded-xl bg-slate-50 p-2 dark:bg-slate-800/70">
                    <img
                      src={previewSrc}
                      alt="Partner logo preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <span className="rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    Click to replace logo
                  </span>
                </>
              ) : (
                <>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/15 to-cyan-500/15 text-orange-600 dark:text-orange-400">
                    <ArrowUpTrayIcon className="h-5 w-5" />
                  </div>
                  <span className={`text-sm font-bold ${textCls}`}>
                    Click to upload logo
                  </span>
                  <span className={`text-[11px] ${subtextCls}`}>
                    PNG, JPG, GIF, or WEBP
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={(e) => handleImageUpload(e, "partnerLogo")}
                className="sr-only"
                disabled={!!uploadingImage}
              />
            </label>

            {/* Right-side actions */}
            <div className="flex flex-1 flex-col justify-between gap-4 self-stretch rounded-2xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="space-y-1">
                <p className={`text-xs font-bold ${textCls}`}>
                  Logo Guidelines
                </p>
                <p className={`text-xs ${subtextCls}`}>
                  Transparent PNGs look sharpest across both light and dark cards.
                  The logo will be appended to the current list — remember to
                  save changes.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={addPartnerLogo}
                  disabled={!canAdd}
                  title={!newPartnerLogo ? "Upload a logo first" : undefined}
                  className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${canAdd
                      ? "bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 text-white shadow-md shadow-orange-500/20 hover:brightness-105 hover:shadow-lg active:scale-[0.99]"
                      : "cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                    }`}
                >
                  {uploadingImage ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <PlusIcon className="h-4 w-4 stroke-[2.5]" />
                      <span>Add Logo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnerLogosSection;