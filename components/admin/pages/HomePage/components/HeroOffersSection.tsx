import React from "react";
import {
  PhotoIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  LinkIcon,
  ArrowUpTrayIcon,
  SwatchIcon,
  ExclamationCircleIcon,
  BoltIcon,
} from "@heroicons/react/24/outline";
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

const COLOR_OPTIONS = [
  { value: "bg-purple-100", label: "Neon Violet", swatch: "#e9d5ff", accent: "#9333ea" },
  { value: "bg-blue-100", label: "Cyber Blue", swatch: "#dbeafe", accent: "#2563eb" },
  { value: "bg-green-100", label: "Turf Green", swatch: "#dcfce7", accent: "#16a34a" },
  { value: "bg-orange-100", label: "Turbo Orange", swatch: "#ffedd5", accent: "#ea580c" },
  { value: "bg-red-100", label: "Crimson Rush", swatch: "#fee2e2", accent: "#dc2626" },
  { value: "bg-pink-100", label: "Hyper Pink", swatch: "#fce7f3", accent: "#db2777" },
  { value: "bg-indigo-100", label: "Cobalt Pulse", swatch: "#e0e7ff", accent: "#4f46e5" },
];

const getColorMeta = (bgValue?: string) =>
  COLOR_OPTIONS.find((c) => c.value === bgValue) ?? {
    value: "bg-orange-100",
    label: "Turbo Orange",
    swatch: "#ffedd5",
    accent: "#ea580c",
  };

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const HeroOffersSection: React.FC = () => {
  const {
    activeSidebarTab,
    addHeroOffer,
    deleteHeroOffer,
    formData,
    handleImageUpload,
    imagePreview,
    imagePreviewField,
    newHeroOffer,
    setEditingHeroOffer,
    setNewHeroOffer,
    theme,
    uploadingImage,
  } = useHomePageContext();

  if (activeSidebarTab !== "offers") return null;

  const inputCls =
    theme.input ??
    "w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-900/90 dark:text-white transition";
  const cardCls = `${theme.cardBg ?? ""} overflow-hidden rounded-2xl border ${theme.border ?? "border-slate-200/80 dark:border-slate-800"
    } shadow-md transition-colors`;
  const textCls = theme.text ?? "text-slate-900 dark:text-white";
  const subtextCls =
    theme.textSecondary ?? "text-slate-500 dark:text-slate-400";

  const offers = formData.hero.offers;

  const previewSrc =
    imagePreviewField === "newHeroOfferImage" && imagePreview
      ? imagePreview
      : newHeroOffer.image;

  const canAdd =
    !!newHeroOffer.title.trim() &&
    !!newHeroOffer.description.trim() &&
    !!newHeroOffer.image &&
    !uploadingImage;

  const activeColorMeta = getColorMeta(newHeroOffer.imageBg);

  return (
    <section className={cardCls}>
      {/* Colorful Gaming + Sports Header */}
      <header className="relative flex flex-col gap-3 border-b border-orange-500/15 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 sm:flex-row sm:items-center sm:justify-between dark:from-orange-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15 md:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
            <BoltIcon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-xl font-extrabold tracking-tight ${textCls}`}>
                Hero Offers
              </h2>
              <span className="hidden rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline-block">
                Gear &amp; Deals
              </span>
            </div>
            <p className={`mt-0.5 text-xs sm:text-sm ${subtextCls}`}>
              Spotlight promos for gaming gear, gym essentials &amp; sports drops.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-orange-500/20 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-orange-600 shadow-sm backdrop-blur-sm dark:bg-slate-900/80 dark:text-orange-400 sm:self-auto">
          <PhotoIcon className="h-4 w-4 text-cyan-500" />
          {offers.length} {offers.length === 1 ? "Active Offer" : "Active Offers"}
        </span>
      </header>

      <div className="space-y-8 p-6 md:p-8">
        {/* Current offers */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className={`text-base font-bold ${textCls}`}>
              Current Offers
            </h3>
            {offers.length > 0 && (
              <span className={`text-xs font-medium ${subtextCls}`}>
                Shown beside hero banner
              </span>
            )}
          </div>

          {offers.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-orange-300/60 bg-gradient-to-br from-orange-50/50 via-white to-cyan-50/40 p-10 text-center dark:border-slate-700 dark:from-slate-900/60 dark:to-slate-800/40">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                <BoltIcon className="h-6 w-6" />
              </div>
              <p className={`text-sm font-bold ${textCls}`}>
                No hero offers live yet
              </p>
              <p className={`mt-1 text-xs ${subtextCls}`}>
                Add a gaming drop, workout bundle, or seasonal sports deal below.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {offers.map((offer, index) => {
                const meta = getColorMeta(offer.imageBg);
                return (
                  <li
                    key={index}
                    className="group relative flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-400/60 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-orange-500/40"
                  >
                    <div
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-white shadow-sm dark:ring-slate-800"
                      style={{ backgroundColor: meta.swatch }}
                    >
                      <img
                        src={offer.image}
                        alt={offer.title || `Offer ${index + 1}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded-md px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs"
                          style={{ backgroundColor: meta.accent }}
                        >
                          #{index + 1}
                        </span>
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10"
                          style={{ backgroundColor: meta.swatch }}
                          title={`Bg: ${meta.label}`}
                        />
                        <p
                          className={`truncate text-sm font-bold ${textCls}`}
                        >
                          {offer.title || "Untitled Offer"}
                        </p>
                      </div>

                      <p className={`truncate text-xs ${subtextCls}`}>
                        {offer.description || "No description"}
                      </p>

                      {offer.linkUrl && (
                        <p className="flex items-center gap-1 truncate pt-0.5 text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                          <LinkIcon className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                          <span className="truncate">
                            {offer.linkText || "Explore Deal"} → {offer.linkUrl}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingHeroOffer({ index, data: offer })
                        }
                        className="rounded-xl p-2 text-amber-600 bg-amber-500/10 transition hover:bg-amber-500/20 dark:text-amber-300"
                        title="Edit offer"
                        aria-label="Edit offer"
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHeroOffer(index)}
                        className="rounded-xl p-2 text-rose-600 bg-rose-500/10 transition hover:bg-rose-500/20 dark:text-rose-300"
                        title="Delete offer"
                        aria-label="Delete offer"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Add offer */}
        <div className="rounded-2xl border border-orange-500/15 bg-gradient-to-br from-orange-50/70 via-slate-50/80 to-cyan-50/60 p-5 sm:p-6 dark:border-slate-800 dark:from-orange-950/20 dark:via-slate-900/60 dark:to-cyan-950/20">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm">
                <SwatchIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className={`text-base font-bold ${textCls}`}>
                  Add New Offer
                </h3>
                <p className={`text-xs ${subtextCls}`}>
                  Pick a vibrant card tint, upload artwork, and set your CTA link.
                </p>
              </div>
            </div>

            <span
              className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200/80 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:self-auto"
            >
              <span
                className="h-3 w-3 rounded-full ring-1 ring-black/15"
                style={{ backgroundColor: activeColorMeta.swatch }}
              />
              {activeColorMeta.label}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Image upload + Live Card Preview */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <label
                  htmlFor="hero-offer-upload"
                  className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${textCls}`}
                >
                  Offer Image <span className="ml-1 text-rose-500">*</span>
                </label>

                <label
                  htmlFor="hero-offer-upload"
                  style={
                    previewSrc
                      ? { backgroundColor: activeColorMeta.swatch }
                      : undefined
                  }
                  className={`flex min-h-[175px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange-400/60 bg-white/85 p-4 text-center transition-all hover:border-orange-500 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/80 ${uploadingImage ? "pointer-events-none opacity-60" : ""
                    }`}
                >
                  {uploadingImage ? (
                    <>
                      <span className="h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
                      <span className={`text-xs font-semibold ${subtextCls}`}>
                        Uploading image…
                      </span>
                    </>
                  ) : previewSrc ? (
                    <div className="w-full space-y-2">
                      <img
                        src={previewSrc}
                        alt="Offer preview"
                        className="h-28 w-full rounded-xl object-cover shadow-sm"
                      />
                      <span className="inline-block rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                        Click to replace image
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/15 to-cyan-500/15 text-orange-600 dark:text-orange-400">
                        <ArrowUpTrayIcon className="h-5 w-5" />
                      </div>
                      <span className={`text-sm font-bold ${textCls}`}>
                        Click to upload
                      </span>
                      <span className={`text-[11px] ${subtextCls}`}>
                        JPG, PNG, GIF, or WEBP
                      </span>
                    </>
                  )}

                  <input
                    id="hero-offer-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={(e) => handleImageUpload(e, "newHeroOfferImage")}
                    className="sr-only"
                    disabled={!!uploadingImage}
                  />
                </label>

                {previewSrc && !newHeroOffer.image && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                    Finalizing image upload…
                  </p>
                )}
              </div>

              {/* Live Card Preview */}
              {(newHeroOffer.title || newHeroOffer.description || previewSrc) && (
                <div
                  className="rounded-2xl border border-black/5 p-3 shadow-xs transition-colors"
                  style={{ backgroundColor: activeColorMeta.swatch }}
                >
                  <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-600">
                    Live Card Preview
                  </p>
                  <div className="flex items-center gap-3 rounded-xl bg-white/90 p-2.5 dark:bg-slate-900/90">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                      {previewSrc ? (
                        <img
                          src={previewSrc}
                          alt="Preview thumbnail"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                          <PhotoIcon className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-xs font-extrabold ${textCls}`}>
                        {newHeroOffer.title.trim() || "PRO GEAR DROP"}
                      </p>
                      <p className={`truncate text-[11px] ${subtextCls}`}>
                        {newHeroOffer.description.trim() ||
                          "Controller, whey or match ball"}
                      </p>
                      {(newHeroOffer.linkText || newHeroOffer.linkUrl) && (
                        <p
                          className="truncate text-[10px] font-bold"
                          style={{ color: activeColorMeta.accent }}
                        >
                          {newHeroOffer.linkText.trim() || "Shop Now"} →{" "}
                          {newHeroOffer.linkUrl.trim() || "/shop"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              <Field
                label="Title"
                htmlFor="offer-title"
                required
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="offer-title"
                  type="text"
                  placeholder="e.g., PRO GAMING & GYM DEAL"
                  value={newHeroOffer.title}
                  onChange={(e) =>
                    setNewHeroOffer({ ...newHeroOffer, title: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>

              <Field
                label="Description"
                htmlFor="offer-description"
                required
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="offer-description"
                  type="text"
                  placeholder="e.g., Mechanical Keyboard or Gym Kit"
                  value={newHeroOffer.description}
                  onChange={(e) =>
                    setNewHeroOffer({
                      ...newHeroOffer,
                      description: e.target.value,
                    })
                  }
                  className={inputCls}
                />
              </Field>

              <Field
                label="Link Text"
                htmlFor="offer-link-text"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="offer-link-text"
                  type="text"
                  placeholder="e.g., Grab Deal"
                  value={newHeroOffer.linkText}
                  onChange={(e) =>
                    setNewHeroOffer({
                      ...newHeroOffer,
                      linkText: e.target.value,
                    })
                  }
                  className={inputCls}
                />
              </Field>

              <Field
                label="Link URL"
                htmlFor="offer-link-url"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="offer-link-url"
                  type="text"
                  placeholder="e.g., /collections/hot-deals"
                  value={newHeroOffer.linkUrl}
                  onChange={(e) =>
                    setNewHeroOffer({
                      ...newHeroOffer,
                      linkUrl: e.target.value,
                    })
                  }
                  className={inputCls}
                />
              </Field>

              <Field
                label="Background Color"
                htmlFor="offer-bg-color"
                className="sm:col-span-2"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {COLOR_OPTIONS.map((c) => {
                      const isSelected = newHeroOffer.imageBg === c.value;
                      return (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() =>
                            setNewHeroOffer({
                              ...newHeroOffer,
                              imageBg: c.value,
                            })
                          }
                          title={c.label}
                          aria-label={`Select ${c.label} background`}
                          style={{ backgroundColor: c.swatch }}
                          className={`h-8 w-8 rounded-full border transition-all ${isSelected
                              ? "scale-110 ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-slate-900"
                              : "border-black/15 opacity-80 hover:scale-105 hover:opacity-100"
                            }`}
                        />
                      );
                    })}
                  </div>

                  <select
                    id="offer-bg-color"
                    value={newHeroOffer.imageBg}
                    onChange={(e) =>
                      setNewHeroOffer({
                        ...newHeroOffer,
                        imageBg: e.target.value,
                      })
                    }
                    className={`${inputCls} max-w-[190px] py-2 font-medium`}
                  >
                    {COLOR_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>

              <div className="sm:col-span-2 mt-2 flex flex-col items-stretch justify-between gap-3 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center dark:border-slate-700/80">
                <p className={`text-xs font-medium ${subtextCls}`}>
                  {canAdd
                    ? "Ready to launch! Add offer, then hit Save Changes."
                    : !newHeroOffer.image
                      ? "Upload a product/banner image to enable Add Offer."
                      : "Enter both Title and Description to continue."}
                </p>

                <button
                  type="button"
                  onClick={addHeroOffer}
                  disabled={!canAdd}
                  title={!canAdd ? "Fill in required fields first" : undefined}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${canAdd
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
                      <span>Add Offer</span>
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

export default HeroOffersSection;