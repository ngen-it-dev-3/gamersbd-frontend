"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Products/Products"), { ssr: false });

export default Page;
