"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/UiElements/Avatars"), { ssr: false });

export default Page;
