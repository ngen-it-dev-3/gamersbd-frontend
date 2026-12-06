"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Faq/Faq"), { ssr: false });

export default Page;
