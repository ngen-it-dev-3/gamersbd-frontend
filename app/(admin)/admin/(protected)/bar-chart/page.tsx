"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Charts/BarChart"), { ssr: false });

export default Page;
