"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/UiElements/Videos"), { ssr: false });

export default Page;
