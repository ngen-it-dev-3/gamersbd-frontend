"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Blogs/AllBlogs"), { ssr: false });

export default Page;
