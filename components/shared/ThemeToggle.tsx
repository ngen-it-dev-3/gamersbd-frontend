"use client";

import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const isDark = mounted && resolvedTheme === "dark";
  const buttonClassName = isDark
    ? "border-white/15 bg-white/5 text-gray-200 hover:border-orange-500 hover:bg-orange-500/10 hover:text-orange-400"
    : "border-gray-300 bg-white text-gray-700 hover:border-orange-500 hover:bg-orange-50 hover:text-orange-600";
  const label = mounted
    ? isDark
      ? "Switch to light mode"
      : "Switch to dark mode"
    : "Toggle color theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={!mounted}
      aria-label={label}
      aria-pressed={mounted ? isDark : undefined}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors disabled:cursor-wait ${buttonClassName}`}
    >
      {mounted && isDark ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </button>
  );
}
