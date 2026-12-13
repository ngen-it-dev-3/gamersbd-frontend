"use client";

import React from "react";

export default function InstallPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900 transition-colors duration-300 dark:bg-[#020617] dark:text-slate-100">
      <div className="mx-auto max-w-3xl px-5 py-12">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Install GamersBD
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Add GamersBD to your Home Screen for a standalone app experience.
          </p>
        </div>

        {/* Android Section */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm transition-colors dark:border-slate-800 dark:bg-[#0f172a]">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Android
          </h2>
          <ol className="mt-4 list-inside list-decimal space-y-3 text-slate-700 marker:font-semibold marker:text-slate-900 dark:text-slate-300 dark:marker:text-slate-200">
            <li>
              <span>Open gamersbd.com in Chrome.</span>
            </li>
            <li>
              <span>Tap the browser menu, then choose </span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                Install app
              </strong>
              <span> or </span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                Add to Home screen
              </strong>
              <span>.</span>
            </li>
            <li>
              <span>Confirm Install.</span>
            </li>
          </ol>
        </div>

        {/* iPhone/iPad Section */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm transition-colors dark:border-slate-800 dark:bg-[#0f172a]">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            iPhone or iPad
          </h2>
          <ol className="mt-4 list-inside list-decimal space-y-3 text-slate-700 marker:font-semibold marker:text-slate-900 dark:text-slate-300 dark:marker:text-slate-200">
            <li>
              <span>Open gamersbd.com in Safari.</span>
            </li>
            <li>
              <span>Tap </span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                Share
              </strong>
              <span>, then </span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                Add to Home Screen
              </strong>
              <span>.</span>
            </li>
            <li>
              <span>Tap Add.</span>
            </li>
          </ol>
        </div>

        {/* Footer Note */}
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          When offline, GamersBD shows an offline notice. Account, checkout, and
          admin data are never stored for offline use.
        </p>
      </div>
    </main>
  );
}