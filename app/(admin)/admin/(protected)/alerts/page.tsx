"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/UiElements/Alerts"), { ssr: false });

export default Page;
