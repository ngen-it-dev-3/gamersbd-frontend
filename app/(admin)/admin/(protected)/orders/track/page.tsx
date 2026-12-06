"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Order/TrackOrder"), { ssr: false });

export default Page;
