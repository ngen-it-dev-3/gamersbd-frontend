"use client";

import { useEffect, useState } from "react";
import { useTheme as useNextTheme } from "next-themes";

type Theme = "light" | "dark";

export function useTheme() {
  const { resolvedTheme, setTheme } = useNextTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const theme: Theme = mounted && resolvedTheme === "dark" ? "dark" : "light";

  return {
    theme,
    mounted,
    toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };
}
