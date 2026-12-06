"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Categories/AllCategories"), { ssr: false });

export default Page;
