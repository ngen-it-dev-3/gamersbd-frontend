"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Tables/BasicTables"), { ssr: false });

export default Page;
