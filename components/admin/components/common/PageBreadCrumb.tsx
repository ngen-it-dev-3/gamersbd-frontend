import Link from "next/link";
import { HomeIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

interface BreadcrumbProps {
  pageTitle: string;
  /** Optional small caption above the title */
  caption?: string;
  /** Optional custom home label (default: "Home") */
  homeLabel?: string;
  /** Optional custom home href (default: "/") */
  homeHref?: string;
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  caption,
  homeLabel = "Home",
  homeHref = "/",
}) => {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      {/* Title block */}
      <div className="min-w-0">
        {caption && (
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {caption}
          </p>
        )}
        <h2 className="truncate text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {pageTitle}
        </h2>
      </div>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="shrink-0">
        <ol className="flex items-center gap-1 text-sm">
          <li>
            <Link
              href={homeHref}
              className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <HomeIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{homeLabel}</span>
            </Link>
          </li>
          <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </li>
          <li
            aria-current="page"
            className="truncate font-medium text-slate-900 dark:text-white"
          >
            {pageTitle}
          </li>
        </ol>
      </nav>
    </div>
  );
};

export default PageBreadcrumb;