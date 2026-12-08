import React from "react";
import { useHomePageContext } from "./HomePageContext";

const HomePageSidebar: React.FC = () => {
  const {
    activeSidebarTab,
    hasChanges,
    setActiveSidebarTab,
    sidebarItems,
    theme,
  } = useHomePageContext();

  const textCls = theme?.text || "text-slate-900 dark:text-white";
  const subtextCls =
    theme?.textSecondary || "text-slate-500 dark:text-slate-400";

  const totalItems = sidebarItems.reduce(
    (sum, item) => sum + (typeof item.count === "number" ? item.count : 0),
    0
  );

  return (
    <aside
      className={`w-72 shrink-0 self-stretch ${theme?.sidebarBg || theme?.cardBg || "bg-white dark:bg-slate-900"
        } border-r ${theme?.border || "border-slate-200/80 dark:border-slate-800"
        } flex flex-col justify-between transition-colors`}
    >
      <div>
        {/* Top Brand Header */}
        <div className="border-b border-orange-500/15 bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-cyan-500/10 px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-lg text-white shadow-md shadow-orange-500/25">
              ⚡
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1
                  className={`truncate text-lg font-extrabold tracking-tight ${textCls}`}
                >
                  Home Settings
                </h1>
                <span className="rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  CMS
                </span>
              </div>
              <p className={`truncate text-xs ${subtextCls}`}>
                Gaming, Gear &amp; Sports
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-3 py-4">
          <p
            className={`mb-2.5 px-3 text-[11px] font-bold uppercase tracking-wider ${subtextCls}`}
          >
            Sections
          </p>

          <nav aria-label="Homepage sections" className="space-y-1">
            {sidebarItems.map((item) => {
              const isActive = activeSidebarTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setActiveSidebarTab(item.id as typeof activeSidebarTab)
                  }
                  className={`group relative flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 ${isActive
                      ? "bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/20"
                      : `${subtextCls} hover:bg-orange-500/[0.07] hover:text-slate-900 dark:hover:bg-slate-800/70 dark:hover:text-white`
                    }`}
                >
                  {isActive && (
                    <span className="absolute left-1 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-white" />
                  )}

                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-base transition-transform duration-150 ${isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-700 group-hover:scale-105 group-hover:bg-orange-500/15 group-hover:text-orange-600 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                    >
                      {item.icon}
                    </span>
                    <span
                      className={`truncate text-sm font-semibold ${isActive ? "text-white font-bold" : textCls
                        }`}
                    >
                      {item.label}
                    </span>
                  </div>

                  {item.count > 0 && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${isActive
                          ? "bg-white text-orange-600"
                          : "bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300"
                        }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Summary & Tip Card */}
      <div className="space-y-3 border-t border-slate-200/80 p-4 dark:border-slate-800">
        <div className="rounded-2xl border border-orange-500/15 bg-gradient-to-br from-orange-50/80 via-amber-50/50 to-cyan-50/70 p-3.5 dark:border-slate-800 dark:from-orange-950/20 dark:via-slate-900/60 dark:to-cyan-950/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              Homepage Overview
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${hasChanges
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
            >
              {hasChanges ? "Unsaved" : "Up to date"}
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/85 px-2.5 py-2 shadow-2xs dark:bg-slate-900/80">
              <p className={`text-[10px] font-semibold ${subtextCls}`}>
                Sections
              </p>
              <p className={`text-sm font-extrabold tabular-nums ${textCls}`}>
                {sidebarItems.length}
              </p>
            </div>
            <div className="rounded-xl bg-white/85 px-2.5 py-2 shadow-2xs dark:bg-slate-900/80">
              <p className={`text-[10px] font-semibold ${subtextCls}`}>
                Active Items
              </p>
              <p className={`text-sm font-extrabold tabular-nums ${textCls}`}>
                {totalItems}
              </p>
            </div>
          </div>

          <p className={`mt-2.5 text-[11px] leading-relaxed ${subtextCls}`}>
            Update any section and click{" "}
            <strong className={textCls}>Save Changes</strong> in the top bar.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default HomePageSidebar;