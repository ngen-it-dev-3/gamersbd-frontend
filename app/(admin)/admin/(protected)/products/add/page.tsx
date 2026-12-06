"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Products/AddProduct"), { ssr: false });

export default Page;
