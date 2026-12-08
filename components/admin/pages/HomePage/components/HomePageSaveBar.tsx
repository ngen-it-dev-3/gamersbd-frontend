import React from "react";
import {
  ArrowPathIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  BoltIcon,
} from "@heroicons/react/24/outline";
import { useHomePageContext } from "./HomePageContext";

const HomePageSaveBar: React.FC = () => {
  const {
    activeSidebarTab,
    error,
    fetchHomeSettings,
    hasChanges,
    saving,
    sidebarItems,
    success,
    theme,
    uploadingImage,
    handleSubmit,
  } = useHomePageContext();

  const activeSection = sidebarItems.find((i) => i.id === activeSidebarTab);
  const busy = saving || !!uploadingImage;
  const disabledSave = busy || !hasChanges;
  const disabledReset = busy;

  const textCls = theme?.text || "text-slate-900 dark:text-white";
  const subtextCls =
    theme?.textSecondary || "text-slate-500 dark:text-slate-400";

  return (
    <div
      className={`sticky top-0 z-20 -mx-2 mb-6 rounded-2xl border ${theme?.border || "border-slate-200/80 dark:border-slate-800"
        } ${theme?.cardBg || "bg-white/95 dark:bg-slate-900/95"
        } bg-gradient-to-r from-orange-500/[0.07] via-amber-500/[0.05] to-cyan-500/[0.07] px-4 py-3.5 shadow-md backdrop-blur-md transition-all sm:mx-0 sm:px-6 sm:py-4`}
    >
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: title + status */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-base text-white shadow-sm shadow-orange-500/25">
              {activeSection?.icon ?? <BoltIcon className="h-4 w-4" />}
            </span>

            <h2
              className={`truncate text-base font-extrabold tracking-tight sm:text-lg ${textCls}`}
            >
              Manage {activeSection?.label ?? "Homepage"}
            </h2>

            {hasChanges ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-700 dark:text-orange-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
                </span>
                Unsaved Changes
              </span>
            ) : (
              <span className="hidden items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 md:inline-flex">
                <CheckIcon className="h-3 w-3" />
                Synced
              </span>
            )}
          </div>

          {/* Feedback row */}
          {(error || success) && (
            <div className="mt-2 flex flex-col gap-1">
              {error && (
                <p
                  role="alert"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-700 dark:text-rose-300"
                >
                  <ExclamationTriangleIcon className="h-4 w-4 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </p>
              )}
              {success && (
                <p
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300"
                >
                  <CheckIcon className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{success}</span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2.5 sm:flex-none">
          <button
            type="button"
            onClick={fetchHomeSettings}
            disabled={disabledReset}
            title="Discard changes and reload"
            className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition-all hover:border-cyan-500/50 hover:bg-cyan-50/50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 sm:text-sm disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <ArrowPathIcon
              className={`h-4 w-4 text-cyan-600 dark:text-cyan-400 ${busy ? "animate-spin" : ""
                }`}
            />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={disabledSave}
            title={!hasChanges ? "No changes to save" : "Save changes"}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-all sm:px-5 sm:text-sm ${disabledSave
                ? "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
                : "bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 text-white shadow-md shadow-orange-500/25 hover:brightness-105 hover:shadow-lg active:scale-[0.99]"
              }`}
          >
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <CheckIcon className="h-4 w-4 stroke-[2.5]" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Uploading hint */}
      {uploadingImage && (
        <p
          className={`mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 ${subtextCls}`}
        >
          <InformationCircleIcon className="h-4 w-4 shrink-0 text-cyan-500" />
          <span>Waiting for image upload to finish before saving…</span>
        </p>
      )}
    </div>
  );
};

export default HomePageSaveBar;