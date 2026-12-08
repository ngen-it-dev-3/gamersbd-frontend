"use client";

import dynamic from "next/dynamic";

const Editor = dynamic(
  () => import("@/components/admin/pages/ContentPages/AboutPageEditor"),
  { ssr: false },
);

export default Editor;
