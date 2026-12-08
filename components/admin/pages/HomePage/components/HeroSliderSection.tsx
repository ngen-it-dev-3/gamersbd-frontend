import React from "react";
import { useHomePageContext } from "./HomePageContext";

const HeroSliderSection: React.FC = () => {
  const {
    activeSidebarTab,
    addSliderSlide,
    deleteSliderSlide,
    formData,
    handleImageUpload,
    imagePreview,
    imagePreviewField,
    newSliderSlide,
    setEditingSliderSlide,
    setFormData,
    setHasChanges,
    setNewSliderSlide,
    theme,
    uploadingImage,
  } = useHomePageContext();

  if (activeSidebarTab !== "slider") return null;

  const activePreviewUrl =
    imagePreviewField === "newSliderImage" && imagePreview
      ? imagePreview
      : newSliderSlide.url;

  const isAddDisabled = !newSliderSlide.url || !!uploadingImage;
  const slides = formData.hero.slider.slides;

  return (
    <section
      className={`${theme.cardBg} ${theme.border} overflow-hidden rounded-2xl border shadow-md transition-colors`}
    >
      {/* Colorful Gaming + Sports Header */}
      <div className="flex flex-col gap-4 border-b border-orange-500/15 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 sm:flex-row sm:items-center sm:justify-between dark:from-orange-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15 md:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-xl text-white shadow-lg shadow-orange-500/25">
            🎮
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-xl font-extrabold tracking-tight ${theme.text}`}>
                Hero Slider
              </h2>
              <span className="hidden rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline-block">
                Arena &amp; Gym Banners
              </span>
            </div>
            <p className={`mt-0.5 text-xs sm:text-sm ${theme.textSecondary}`}>
              Manage main hero carousel speed, height, slides &amp; campaign links.
            </p>
          </div>
        </div>

        <label
          htmlFor="hero-slider-enabled"
          className="inline-flex cursor-pointer select-none items-center gap-3 rounded-full border border-orange-500/20 bg-white/85 px-3.5 py-2 shadow-xs backdrop-blur-xs dark:bg-slate-900/85"
        >
          <span className={`text-xs font-bold ${theme.text}`}>
            {formData.hero.slider.enabled ? "Slider Live" : "Slider Off"}
          </span>
          <span className="relative inline-flex items-center">
            <input
              id="hero-slider-enabled"
              type="checkbox"
              checked={formData.hero.slider.enabled}
              onChange={(e) => {
                setFormData((prev) => ({
                  ...prev,
                  hero: {
                    ...prev.hero,
                    slider: {
                      ...prev.hero.slider,
                      enabled: e.target.checked,
                    },
                  },
                }));
                setHasChanges(true);
              }}
              className="peer sr-only"
            />
            <span className="h-6 w-11 rounded-full bg-slate-300 transition-colors after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-xs after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-orange-500 peer-checked:to-emerald-500 peer-checked:after:translate-x-5 dark:bg-slate-600" />
          </span>
        </label>
      </div>

      <div className="space-y-8 p-6 md:p-8">
        {/* Slider Settings */}
        <div className="rounded-2xl border border-orange-500/15 bg-gradient-to-br from-orange-50/60 via-slate-50/80 to-cyan-50/50 p-5 dark:border-slate-800 dark:from-orange-950/15 dark:via-slate-900/50 dark:to-cyan-950/15">
          <div className="mb-4 flex items-center justify-between">
            <h3
              className={`text-xs font-extrabold uppercase tracking-wider ${theme.textSecondary}`}
            >
              ⚡ Carousel Settings
            </h3>
            <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
              Auto &amp; Layout
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="autoplay-speed"
                className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${theme.text}`}
              >
                Auto-play Speed (ms)
              </label>
              <input
                id="autoplay-speed"
                type="number"
                min={0}
                step={100}
                value={formData.hero.slider.settings.autoplaySpeed}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setFormData((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      slider: {
                        ...prev.hero.slider,
                        settings: {
                          ...prev.hero.slider.settings,
                          autoplaySpeed: Number.isNaN(parsed) ? 0 : parsed,
                        },
                      },
                    },
                  }));
                  setHasChanges(true);
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 ${theme.input}`}
              />
            </div>

            <div>
              <label
                htmlFor="slider-height"
                className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${theme.text}`}
              >
                Slider Height
              </label>
              <input
                id="slider-height"
                type="text"
                placeholder="e.g., 520px or 70vh"
                value={formData.hero.slider.settings.height}
                onChange={(e) => {
                  setFormData((prev) => ({
                    ...prev,
                    hero: {
                      ...prev.hero,
                      slider: {
                        ...prev.hero.slider,
                        settings: {
                          ...prev.hero.slider.settings,
                          height: e.target.value,
                        },
                      },
                    },
                  }));
                  setHasChanges(true);
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 ${theme.input}`}
              />
            </div>
          </div>
        </div>

        {/* Current Slides */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className={`text-base font-bold ${theme.text}`}>
              Current Slides
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-700 dark:text-cyan-300">
              <span>🎞️</span>
              {slides.length} {slides.length === 1 ? "Slide" : "Slides"}
            </span>
          </div>

          {slides.length === 0 ? (
            <div
              className={`rounded-2xl border-2 border-dashed border-orange-300/60 bg-gradient-to-br from-orange-50/40 via-white/60 to-cyan-50/40 p-10 text-center dark:border-slate-700 dark:from-slate-900/50 dark:to-slate-800/40`}
            >
              <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-xl">
                🏋️‍♂️
              </div>
              <p className={`text-sm font-bold ${theme.text}`}>
                No hero slides added yet
              </p>
              <p className={`mt-1 text-xs ${theme.textSecondary}`}>
                Upload a wide banner below to launch your first gaming, gym, or sports slide.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {slides.map((slide, index) => (
                <div
                  key={index}
                  className={`group flex flex-col overflow-hidden rounded-2xl border ${theme.border} bg-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-400/60 hover:shadow-lg dark:bg-slate-900/70 dark:hover:border-orange-500/40`}
                >
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={slide.url}
                      alt={slide.alt || `Slide ${index + 1}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
                      Slide #{index + 1}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                    <div className="min-w-0 space-y-1">
                      <p
                        className={`truncate text-sm font-bold ${theme.text}`}
                        title={slide.alt || "Untitled"}
                      >
                        {slide.alt || "Untitled Slide"}
                      </p>
                      <p
                        className="truncate text-xs font-semibold text-cyan-600 dark:text-cyan-400"
                        title={slide.link}
                      >
                        {slide.link ? `🔗 ${slide.link}` : "No destination link"}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-700/70">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingSliderSlide({ index, data: slide })
                        }
                        className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-500/25 dark:text-amber-300"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSliderSlide(index)}
                        className="rounded-xl bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-500/25 dark:text-rose-300"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add New Slide */}
        <div className="rounded-2xl border border-orange-500/15 bg-gradient-to-br from-orange-50/70 via-slate-50/80 to-cyan-50/60 p-5 sm:p-6 dark:border-slate-800 dark:from-orange-950/20 dark:via-slate-900/60 dark:to-cyan-950/20">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-cyan-500 text-base text-white shadow-sm">
                ✨
              </div>
              <div>
                <h3 className={`text-base font-bold ${theme.text}`}>
                  Add New Slide
                </h3>
                <p className={`text-xs ${theme.textSecondary}`}>
                  Upload banner artwork first, set alt &amp; link, then save changes.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Upload & Preview */}
            <div className="space-y-4 lg:col-span-5">
              <div>
                <label
                  htmlFor="new-slide-upload"
                  className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${theme.text}`}
                >
                  Slide Image <span className="ml-1 text-rose-500">*</span>
                </label>

                <label
                  htmlFor="new-slide-upload"
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-400/60 bg-white/85 p-5 text-center transition-all hover:border-orange-500 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/80 ${uploadingImage ? "pointer-events-none opacity-60" : ""
                    }`}
                >
                  <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/15 to-cyan-500/15 text-xl">
                    🖼️
                  </span>
                  <span className={`text-sm font-bold ${theme.text}`}>
                    {uploadingImage
                      ? "Uploading image..."
                      : "Click to upload banner"}
                  </span>
                  <span className={`mt-1 text-[11px] ${theme.textSecondary}`}>
                    JPEG, PNG, GIF, or WEBP
                  </span>
                  <input
                    id="new-slide-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={(e) => handleImageUpload(e, "newSliderImage")}
                    disabled={!!uploadingImage}
                    className="sr-only"
                  />
                </label>
              </div>

              {activePreviewUrl && (
                <div className="overflow-hidden rounded-2xl border border-orange-500/20 bg-white/90 shadow-xs dark:bg-slate-900/90">
                  <div className="relative h-28 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={activePreviewUrl}
                      alt="Uploaded slide preview"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2 left-2 rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                      Banner Preview
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className={`truncate text-xs font-bold ${theme.text}`}>
                        {newSliderSlide.alt.trim() || "New Hero Slide"}
                      </p>
                      <p className="truncate text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
                        {newSliderSlide.link?.trim() || "/shop"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      Ready
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Slide Details */}
            <div className="space-y-4 lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-slide-alt"
                    className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${theme.text}`}
                  >
                    Alt Text
                  </label>
                  <input
                    id="new-slide-alt"
                    type="text"
                    placeholder="e.g., Pro Gaming Setup or Gym Gear"
                    value={newSliderSlide.alt}
                    onChange={(e) =>
                      setNewSliderSlide({
                        ...newSliderSlide,
                        alt: e.target.value,
                      })
                    }
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 ${theme.input}`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-slide-link"
                    className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${theme.text}`}
                  >
                    Link URL
                  </label>
                  <input
                    id="new-slide-link"
                    type="text"
                    placeholder="e.g., /collections/gaming"
                    value={newSliderSlide.link ?? ""}
                    onChange={(e) =>
                      setNewSliderSlide({
                        ...newSliderSlide,
                        link: e.target.value,
                      })
                    }
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 ${theme.input}`}
                  />
                </div>
              </div>

              <div className="flex flex-col items-stretch justify-between gap-3 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center dark:border-slate-700/80">
                <p className={`text-xs font-medium ${theme.textSecondary}`}>
                  {!isAddDisabled
                    ? "Slide ready to add. Remember to save page changes afterward."
                    : "Upload a slide image to enable Add Slide."}
                </p>

                <button
                  type="button"
                  onClick={addSliderSlide}
                  disabled={isAddDisabled}
                  className={`inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold transition-all sm:w-auto ${!isAddDisabled
                      ? "bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 text-white shadow-md shadow-orange-500/20 hover:brightness-105 hover:shadow-lg active:scale-[0.99]"
                      : "cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                    }`}
                >
                  <span>➕</span>
                  <span>Add Slide</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSliderSection;