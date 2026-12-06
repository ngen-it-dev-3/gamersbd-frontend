"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/UserProfiles"), { ssr: false });

export default Page;
