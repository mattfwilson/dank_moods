// src/components/ThemeSync.tsx
"use client";
import { useEffect } from "react";
import { useThemeStore } from "@/store/theme-store";

export function ThemeSync() {
  const setPreset = useThemeStore((s) => s.setPreset);
  useEffect(() => {
    const saved = localStorage.getItem("activeTheme");
    if (saved) setPreset(saved);
  }, [setPreset]);
  return null;
}
