"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/HomePage/HomePage"), { ssr: false });

export default Page;
