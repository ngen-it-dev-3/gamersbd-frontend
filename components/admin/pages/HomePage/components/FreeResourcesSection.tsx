import React from "react";
import {
  ArrowTopRightOnSquareIcon,
  ArrowDownTrayIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import type { FreeResourceItem } from "@/types/admin/homeSettings.types";
import { useHomePageContext } from "./HomePageContext";

const FreeResourcesSection: React.FC = () => {
  const {
    activeSidebarTab,
    formData,
    setFormData,
    setHasChanges,
    theme,
  } = useHomePageContext();

  if (activeSidebarTab !== "free-resources") return null;

  const inputCls =
    "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 shadow-2xs focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-900 dark:text-white";
  const textCls = theme.text || "text-slate-900 dark:text-white";
  const subtextCls = theme.textSecondary || "text-slate-500 dark:text-slate-400";
  const cardCls = `${theme.cardBg || "bg-white dark:bg-slate-900"} rounded-2xl border ${
    theme.border || "border-slate-200 dark:border-slate-800"
  } shadow-md`;
  const settings = formData.freeResources;

  const updateSettings = (
    updates: Partial<typeof settings>,
  ): void => {
    setFormData((previous) => ({
      ...previous,
      freeResources: { ...previous.freeResources, ...updates },
    }));
    setHasChanges(true);
  };

  const updateItem = (
    index: number,
    updates: Partial<FreeResourceItem>,
  ): void => {
    const items = settings.items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...updates } : item,
    );
    updateSettings({ items });
  };

  const addItem = (kind: FreeResourceItem["kind"]): void => {
    const newItem: FreeResourceItem = {
      kind,
      title: "",
      description: "",
      imageUrl: "",
      linkUrl: "",
      linkText: kind === "game" ? "Play now" : "Open",
      order: settings.items.length,
    };
    updateSettings({ items: [...settings.items, newItem] });
  };

  const removeItem = (index: number): void => {
    updateSettings({
      items: settings.items
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, order) => ({ ...item, order })),
    });
  };

  return (
    <section className={cardCls}>
      <header className="flex flex-col gap-3 border-b border-orange-500/15 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 sm:flex-row sm:items-center sm:justify-between md:px-8">
        <div>
          <h2 className={`text-xl font-extrabold tracking-tight ${textCls}`}>
            Free Games &amp; Resources
          </h2>
          <p className={`mt-1 text-sm ${subtextCls}`}>
            Curate homepage games and downloadable resources with their own links and images.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(event) => updateSettings({ enabled: event.target.checked })}
            className="h-4 w-4 rounded border-slate-300 accent-orange-500"
          />
          <span className={textCls}>Show on homepage</span>
        </label>
      </header>

      <div className="space-y-6 p-6 md:p-8">
        <div className="grid gap-4 md:grid-cols-2">
          <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
            Section title
            <input
              value={settings.title}
              onChange={(event) => updateSettings({ title: event.target.value })}
              maxLength={120}
              className={`${inputCls} mt-2 normal-case tracking-normal`}
              placeholder="Free Games & Resources"
            />
          </label>
          <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
            Section description
            <input
              value={settings.description}
              onChange={(event) => updateSettings({ description: event.target.value })}
              maxLength={500}
              className={`${inputCls} mt-2 normal-case tracking-normal`}
              placeholder="Optional short introduction"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className={`text-base font-bold ${textCls}`}>Curated entries</h3>
            <p className={`mt-1 text-xs ${subtextCls}`}>
              Enter an HTTPS URL or a same-site path for each image and destination.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => addItem("game")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              <PlusIcon className="h-4 w-4" />
              Add game
            </button>
            <button
              type="button"
              onClick={() => addItem("resource")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-cyan-700"
            >
              <PlusIcon className="h-4 w-4" />
              Add resource
            </button>
          </div>
        </div>

        {settings.items.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
            <p className={`text-sm font-bold ${textCls}`}>No entries yet</p>
            <p className={`mt-1 text-xs ${subtextCls}`}>
              Add a game or resource, then save changes to publish it on the homepage.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {settings.items.map((item, index) => (
              <article
                key={item._id || `${item.kind}-${index}`}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50 md:p-5"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {item.kind === "game" ? (
                      <ArrowTopRightOnSquareIcon className="h-5 w-5 text-orange-500" />
                    ) : (
                      <ArrowDownTrayIcon className="h-5 w-5 text-cyan-600" />
                    )}
                    <span className={`text-sm font-extrabold ${textCls}`}>
                      {item.kind === "game" ? "Game" : "Resource"} {index + 1}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    aria-label={`Remove ${item.title || item.kind}`}
                    className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
                    Type
                    <select
                      value={item.kind}
                      onChange={(event) => {
                        const kind: FreeResourceItem["kind"] =
                          event.target.value === "game" ? "game" : "resource";
                        updateItem(index, {
                          kind,
                          linkText: kind === "game" ? "Play now" : "Open",
                        });
                      }}
                      className={`${inputCls} mt-2 normal-case tracking-normal`}
                    >
                      <option value="game">Free game</option>
                      <option value="resource">Free resource</option>
                    </select>
                  </label>
                  <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
                    Title
                    <input
                      value={item.title}
                      onChange={(event) => updateItem(index, { title: event.target.value })}
                      maxLength={120}
                      className={`${inputCls} mt-2 normal-case tracking-normal`}
                      placeholder="Game or resource name"
                    />
                  </label>
                  <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
                    Image URL
                    <input
                      value={item.imageUrl}
                      onChange={(event) =>
                        updateItem(index, { imageUrl: event.target.value })
                      }
                      className={`${inputCls} mt-2 normal-case tracking-normal`}
                      placeholder="https://... or /images/..."
                      type="text"
                    />
                  </label>
                  <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
                    Destination / download URL
                    <input
                      value={item.linkUrl}
                      onChange={(event) => updateItem(index, { linkUrl: event.target.value })}
                      className={`${inputCls} mt-2 normal-case tracking-normal`}
                      placeholder="https://... or /free-resources/..."
                      type="text"
                      required
                    />
                  </label>
                  <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
                    Button label
                    <input
                      value={item.linkText}
                      onChange={(event) => updateItem(index, { linkText: event.target.value })}
                      maxLength={40}
                      className={`${inputCls} mt-2 normal-case tracking-normal`}
                      placeholder={item.kind === "game" ? "Play now" : "Open"}
                    />
                  </label>
                  <label className={`text-xs font-bold uppercase tracking-wider ${textCls}`}>
                    Description
                    <input
                      value={item.description}
                      onChange={(event) =>
                        updateItem(index, { description: event.target.value })
                      }
                      maxLength={500}
                      className={`${inputCls} mt-2 normal-case tracking-normal`}
                      placeholder="Optional details"
                    />
                  </label>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FreeResourcesSection;
