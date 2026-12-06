import GridShape from "../../components/common/GridShape";
import Link from "next/link";
import PageMeta from "../../components/common/PageMeta";

export default function NotFound() {
  return (
    <>
      <PageMeta
        title="React.js 404 Dashboard | TailAdmin - React.js Admin Dashboard Template"
        description="This is React.js 404 Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      <div className="relative flex flex-col items-center justify-center min-h-screen p-6 overflow-hidden z-1">
        <GridShape />
        <div className="mx-auto w-full max-w-[242px] text-center sm:max-w-[472px]">
          <h1 className="mb-8 font-bold text-admin-gray-800 text-title-md dark:text-admin-white/90 xl:text-title-2xl">
            ERROR
          </h1>

          <img src="/images/error/404.svg" alt="404" className="dark:hidden" />
          <img
            src="/images/error/404-dark.svg"
            alt="404"
            className="hidden dark:block"
          />

          <p className="mt-10 mb-6 text-base text-admin-gray-700 dark:text-admin-gray-400 sm:text-lg">
            We can’t seem to find the page you are looking for!
          </p>

          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-admin-gray-300 bg-admin-white px-5 py-3.5 text-sm font-medium text-admin-gray-700 shadow-theme-xs hover:bg-admin-gray-50 hover:text-admin-gray-800 dark:border-admin-gray-700 dark:bg-admin-gray-800 dark:text-admin-gray-400 dark:hover:bg-admin-white/[0.03] dark:hover:text-admin-gray-200"
          >
            Back to Home Page
          </Link>
        </div>
        {/* <!-- Footer --> */}
        <p className="absolute text-sm text-center text-admin-gray-500 -translate-x-1/2 bottom-6 left-1/2 dark:text-admin-gray-400">
          &copy; {new Date().getFullYear()} - TailAdmin
        </p>
      </div>
    </>
  );
}
