import React from "react";
import {
  PhotoIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowUpTrayIcon,
  SwatchIcon,
  Squares2X2Icon,
  TagIcon,
  LinkIcon,
  DocumentTextIcon,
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

const BADGE_COLORS = [
  { value: "purple", label: "Neon Violet", swatch: "#a855f7" },
  { value: "blue", label: "Cyber Blue", swatch: "#3b82f6" },
  { value: "green", label: "Turf Green", swatch: "#22c55e" },
  { value: "orange", label: "Turbo Orange", swatch: "#f97316" },
  { value: "red", label: "Crimson Rush", swatch: "#ef4444" },
];

const getBadgeMeta = (colorValue?: string) =>
  BADGE_COLORS.find((c) => c.value === colorValue) ?? {
    value: "orange",
    label: "Turbo Orange",
    swatch: "#f97316",
  };

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const PromoSectionOne: React.FC = () => {
  const {
    activeSidebarTab,
    addPromoCard,
    deletePromoCard,
    formData,
    handleImageUpload,
    imagePreview,
    imagePreviewField,
    newPromoCard,
    setEditingPromoCard,
    setFormData,
    setHasChanges,
    setNewPromoCard,
    theme,
    uploadingImage,
  } = useHomePageContext();

  if (activeSidebarTab !== "promo1") return null;

  // Explicit crisp input styling so incomplete theme.input strings never strip borders/backgrounds
  const inputCls =
    "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 shadow-2xs focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-900 dark:text-white transition";
  const cardCls = `${theme.cardBg || "bg-white dark:bg-slate-900"} overflow-hidden rounded-2xl border ${
    theme.border || "border-slate-200 dark:border-slate-800"
  } shadow-md transition-colors`;
  const textCls = theme.text || "text-slate-900 dark:text-white";
  const subtextCls =
    theme.textSecondary || "text-slate-500 dark:text-slate-400";

  const cards = formData.promotionalSection.cards;

  const previewSrc =
    imagePreviewField === "newPromoCardImage" && imagePreview
      ? imagePreview
      : newPromoCard.image;

  const canAdd =
    !!newPromoCard.gameTitle.trim() &&
    !!newPromoCard.heading.trim() &&
    !!newPromoCard.description.trim() &&
    !!newPromoCard.image &&
    !uploadingImage;

  const activeBadgeMeta = getBadgeMeta(newPromoCard.badgeColor);

  return (
    <section className={cardCls}>
      {/* Colorful Gaming + Sports Header */}
      <header className="flex flex-col gap-3 border-b border-orange-500/15 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 sm:flex-row sm:items-center sm:justify-between dark:from-orange-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15 md:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
            <Squares2X2Icon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-xl font-extrabold tracking-tight ${textCls}`}>
                Promotional Section One
              </h2>
              <span className="hidden rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline-block">
                Spotlight Grid
              </span>
            </div>
            <p className={`mt-0.5 text-xs sm:text-sm ${subtextCls}`}>
              Two-column feature cards for gaming drops, accessories &amp; gym gear.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-cyan-500/25 bg-white px-3.5 py-1.5 text-xs font-bold text-cyan-700 shadow-2xs dark:bg-slate-900 dark:text-cyan-300 sm:self-auto">
          <Squares2X2Icon className="h-4 w-4 text-orange-500" />
          2 Columns
        </span>
      </header>

      <div className="space-y-8 p-6 md:p-8">
        {/* Section title */}
        <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-50/70 via-slate-50 to-cyan-50/60 p-5 dark:border-slate-800 dark:from-orange-950/20 dark:via-slate-900/60 dark:to-cyan-950/20">
          <Field
            label="Section Title"
            htmlFor="promo1-section-title"
            hint="Displayed as the section heading above the promotional cards."
            textClass={textCls}
            hintClass={subtextCls}
          >
            <input
              id="promo1-section-title"
              type="text"
              placeholder="e.g., FEATURED ARENA & WORKOUT DROPS"
              value={formData.promotionalSection.title}
              onChange={(e) => {
                setFormData((prev) => ({
                  ...prev,
                  promotionalSection: {
                    ...prev.promotionalSection,
                    title: e.target.value,
                  },
                }));
                setHasChanges(true);
              }}
              className={inputCls}
            />
          </Field>
        </div>

        {/* Current cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className={`text-base font-bold ${textCls}`}>Current Cards</h3>
              <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-extrabold text-orange-600 dark:text-orange-400">
                {cards.length}
              </span>
            </div>
            {cards.length > 0 && (
              <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
                2-Col Showcase
              </span>
            )}
          </div>

          {cards.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-orange-300/70 bg-gradient-to-br from-orange-50/50 via-white to-cyan-50/40 p-10 text-center dark:border-slate-700 dark:from-slate-900/60 dark:to-slate-800/40">
              <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                <Squares2X2Icon className="h-6 w-6" />
              </div>
              <p className={`text-sm font-bold ${textCls}`}>
                No promo cards added yet
              </p>
              <p className={`mt-1 text-xs ${subtextCls}`}>
                Add your first card below to feature a game pack, gear bundle, or sports deal.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {cards.map((card, index) => {
                const badgeMeta = getBadgeMeta(card.badgeColor);
                return (
                  <div
                    key={index}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-400/70 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-orange-500/40"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={card.image}
                        alt={card.gameTitle || `Promo card ${index + 1}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span className="rounded-lg bg-slate-900/80 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          #{index + 1}
                        </span>
                        {card.badge && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm"
                            style={{ backgroundColor: badgeMeta.swatch }}
                          >
                            {card.badge}
                          </span>
                        )}
                      </div>

                      <div className="absolute right-3 top-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPromoCard({
                              index,
                              data: card,
                              section: "promotionalSection",
                            })
                          }
                          className="rounded-xl bg-white/95 p-2 text-amber-600 shadow-sm transition hover:bg-white dark:bg-slate-900/95 dark:text-amber-300"
                          title="Edit card"
                          aria-label="Edit card"
                        >
                          <PencilSquareIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            deletePromoCard("promotionalSection", index)
                          }
                          className="rounded-xl bg-white/95 p-2 text-rose-600 shadow-sm transition hover:bg-white dark:bg-slate-900/95 dark:text-rose-300"
                          title="Delete card"
                          aria-label="Delete card"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 p-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: badgeMeta.swatch }}
                          title={`Badge Color: ${badgeMeta.label}`}
                        />
                        <p className={`truncate text-sm font-bold ${textCls}`}>
                          {card.gameTitle || "Untitled Promo"}
                        </p>
                      </div>

                      <p className={`truncate text-xs font-medium ${subtextCls}`}>
                        {card.heading || "No heading"}
                      </p>

                      {card.linkUrl && (
                        <p className="flex items-center gap-1 truncate pt-1 text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                          <LinkIcon className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                          <span className="truncate">
                            {card.linkText ? `${card.linkText} → ` : ""}
                            {card.linkUrl}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add card */}
        <div className="rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-50/70 via-slate-50 to-cyan-50/60 p-5 sm:p-6 dark:border-slate-800 dark:from-orange-950/20 dark:via-slate-900/60 dark:to-cyan-950/20">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-cyan-500 text-white shadow-sm">
                <SwatchIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className={`text-base font-bold ${textCls}`}>
                  Add New Card
                </h3>
                <p className={`text-xs ${subtextCls}`}>
                  Upload card artwork, choose a badge tint, and add CTA details.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:self-auto">
              <span
                className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/15"
                style={{ backgroundColor: activeBadgeMeta.swatch }}
              />
              {activeBadgeMeta.label}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Upload & Live Preview */}
            <div className="space-y-4 lg:col-span-4">
              <div>
                <label
                  htmlFor="promo1-card-upload"
                  className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${textCls}`}
                >
                  Card Image <span className="ml-1 text-rose-500">*</span>
                </label>

                <label
                  htmlFor="promo1-card-upload"
                  className={`flex min-h-[185px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange-400/70 bg-white p-4 text-center shadow-2xs transition-all hover:border-orange-500 hover:bg-orange-50/30 dark:border-slate-700 dark:bg-slate-900 ${
                    uploadingImage ? "pointer-events-none opacity-60" : ""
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
                        alt="Card preview"
                        className="h-28 w-full rounded-xl object-cover shadow-sm"
                      />
                      <span className="inline-block rounded-lg bg-slate-900/85 px-2.5 py-1 text-[11px] font-semibold text-white">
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
                    id="promo1-card-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={(e) => handleImageUpload(e, "newPromoCardImage")}
                    className="sr-only"
                    disabled={!!uploadingImage}
                  />
                </label>
              </div>

              {(newPromoCard.gameTitle ||
                newPromoCard.heading ||
                newPromoCard.badge ||
                previewSrc) && (
                <div className="overflow-hidden rounded-2xl border border-orange-500/20 bg-white shadow-xs dark:bg-slate-900">
                  <div className="relative h-24 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    {previewSrc ? (
                      <img
                        src={previewSrc}
                        alt="Live card preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <PhotoIcon className="h-6 w-6" />
                      </div>
                    )}
                    {newPromoCard.badge.trim() && (
                      <span
                        className="absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase text-white shadow-xs"
                        style={{ backgroundColor: activeBadgeMeta.swatch }}
                      >
                        {newPromoCard.badge.trim()}
                      </span>
                    )}
                  </div>
                  <div className="px-3.5 py-2.5">
                    <p className={`truncate text-xs font-extrabold ${textCls}`}>
                      {newPromoCard.gameTitle.trim() || "GAME / GEAR TITLE"}
                    </p>
                    <p className={`truncate text-[11px] ${subtextCls}`}>
                      {newPromoCard.heading.trim() ||
                        "Pro tournament or workout pack"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              <Field
                label="Game / Gear Title"
                htmlFor="promo1-game-title"
                required
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="promo1-game-title"
                  type="text"
                  placeholder="e.g., FORTNITE or APEX LIFT"
                  value={newPromoCard.gameTitle}
                  onChange={(e) =>
                    setNewPromoCard({
                      ...newPromoCard,
                      gameTitle: e.target.value,
                    })
                  }
                  className={inputCls}
                />
              </Field>

              <Field
                label="Badge"
                htmlFor="promo1-badge"
                hint="Optional small label above the card."
                textClass={textCls}
                hintClass={subtextCls}
              >
                <div className="relative flex items-center">
                  <TagIcon className="pointer-events-none absolute left-3.5 h-4 w-4 shrink-0 text-orange-500" />
                  <input
                    id="promo1-badge"
                    type="text"
                    placeholder="e.g., EPIC PACK"
                    value={newPromoCard.badge}
                    onChange={(e) =>
                      setNewPromoCard({
                        ...newPromoCard,
                        badge: e.target.value,
                      })
                    }
                    className={`${inputCls} pl-10`}
                  />
                </div>
              </Field>

              <Field
                label="Heading"
                htmlFor="promo1-heading"
                required
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="promo1-heading"
                  type="text"
                  placeholder="e.g., AmongUs x Fortnite"
                  value={newPromoCard.heading}
                  onChange={(e) =>
                    setNewPromoCard({
                      ...newPromoCard,
                      heading: e.target.value,
                    })
                  }
                  className={inputCls}
                />
              </Field>

              <Field
                label="Badge Color"
                htmlFor="promo1-badge-color"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex shrink-0 items-center gap-1.5">
                    {BADGE_COLORS.map((c) => {
                      const isSelected = newPromoCard.badgeColor === c.value;
                      return (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() =>
                            setNewPromoCard({
                              ...newPromoCard,
                              badgeColor: c.value,
                            })
                          }
                          title={c.label}
                          aria-label={`Select ${c.label} badge color`}
                          style={{ backgroundColor: c.swatch }}
                          className={`h-7 w-7 shrink-0 rounded-full border transition-all ${
                            isSelected
                              ? "scale-110 ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-slate-900"
                              : "border-black/15 opacity-85 hover:scale-105 hover:opacity-100"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <select
                    id="promo1-badge-color"
                    value={newPromoCard.badgeColor}
                    onChange={(e) =>
                      setNewPromoCard({
                        ...newPromoCard,
                        badgeColor: e.target.value,
                      })
                    }
                    className={`${inputCls} min-w-[135px] flex-1 py-2`}
                  >
                    {BADGE_COLORS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </Field>

              <Field
                label="Description"
                htmlFor="promo1-description"
                required
                className="sm:col-span-2"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <div className="relative">
                  <DocumentTextIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <textarea
                    id="promo1-description"
                    placeholder="Describe the gaming bundle, gym gear, or sports offer…"
                    value={newPromoCard.description}
                    onChange={(e) =>
                      setNewPromoCard({
                        ...newPromoCard,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    className={`${inputCls} pl-10`}
                  />
                </div>
              </Field>

              <Field
                label="Link Text"
                htmlFor="promo1-link-text"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <input
                  id="promo1-link-text"
                  type="text"
                  placeholder="e.g., Learn More"
                  value={newPromoCard.linkText}
                  onChange={(e) =>
                    setNewPromoCard({
                      ...newPromoCard,
                      linkText: e.target.value,
                    })
                  }
                  className={inputCls}
                />
              </Field>

              <Field
                label="Link URL"
                htmlFor="promo1-link-url"
                textClass={textCls}
                hintClass={subtextCls}
              >
                <div className="relative flex items-center">
                  <LinkIcon className="pointer-events-none absolute left-3.5 h-4 w-4 shrink-0 text-cyan-500" />
                  <input
                    id="promo1-link-url"
                    type="text"
                    placeholder="e.g., /shop"
                    value={newPromoCard.linkUrl}
                    onChange={(e) =>
                      setNewPromoCard({
                        ...newPromoCard,
                        linkUrl: e.target.value,
                      })
                    }
                    className={`${inputCls} pl-10`}
                  />
                </div>
              </Field>

              <div className="sm:col-span-2 mt-2 flex flex-col items-stretch justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center dark:border-slate-700">
                <p className={`text-xs font-medium ${subtextCls}`}>
                  {canAdd
                    ? "Card ready to add. Remember to save page changes afterward."
                    : !newPromoCard.image
                      ? "Upload a card image to enable Add Card."
                      : "Fill in the required fields (Game/Gear Title, Heading, Description)."}
                </p>

                <button
                  type="button"
                  onClick={() => addPromoCard("promotionalSection")}
                  disabled={!canAdd}
                  title={!canAdd ? "Fill in required fields first" : undefined}
                  className={`inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                    canAdd
                      ? "bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 text-white shadow-md shadow-orange-500/20 hover:brightness-105 hover:shadow-lg active:scale-[0.99]"
                      : "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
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
                      <span>Add Card</span>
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

export default PromoSectionOne;