"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Brands/AllBrands"), { ssr: false });

export default Page;
