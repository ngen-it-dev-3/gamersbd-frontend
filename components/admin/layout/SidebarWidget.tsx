import { ArrowUpRight, Sparkles, Gamepad2 } from "lucide-react";
import Link from "next/link";

export default function SidebarWidget() {
  return (
    <div
      className="
        group relative mx-auto mb-6 w-full max-w-[240px] overflow-hidden
        rounded-2xl border border-slate-200/70 bg-gradient-to-br
        from-slate-50 via-white to-slate-50 px-4 py-5 text-center
        shadow-sm transition-all duration-300 hover:shadow-md
        dark:border-slate-700/60 dark:from-slate-800/60 dark:via-slate-800/40 dark:to-slate-900/60
      "
    >
      {/* Decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-500/10 blur-2xl transition-opacity duration-300 group-hover:opacity-80 dark:bg-brand-500/20"
      />

      {/* Icon badge */}
      <div className="relative mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 ring-1 ring-brand-500/20 dark:bg-brand-500/15 dark:text-brand-400 dark:ring-brand-500/30">
        <Gamepad2 className="h-5 w-5" strokeWidth={2.2} />
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-brand-500 shadow-sm dark:bg-slate-800 dark:text-brand-400">
          <Sparkles className="h-2.5 w-2.5" />
        </span>
      </div>

      {/* Title */}
      <h3 className="relative mb-1.5 text-sm font-semibold leading-tight text-slate-900 dark:text-white">
        Welcome to GamersBD
      </h3>

      {/* Subtitle */}
      <p className="relative mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Manage products, orders, categories and monitor platform growth from one
        powerful dashboard.
      </p>

      {/* CTA */}
      <Link
        href="/"
        target="_blank"
        rel="nofollow noopener noreferrer"
        className="
          group/btn relative flex items-center justify-center gap-1.5
          rounded-lg bg-brand-500 px-3 py-2.5 text-xs font-semibold
          text-white shadow-sm transition-all duration-200
          hover:bg-brand-600 hover:shadow-md
          focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500
          focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900
        "
      >
        Visit GamersBD
        <ArrowUpRight
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
          strokeWidth={2.5}
        />
      </Link>
    </div>
  );
}