// src/components/ThemeSync.tsx
"use client";
import { useEffect } from "react";
import { useThemeStore } from "@/store/theme-store";

export function ThemeSync() {
  const setPreset = useThemeStore((s) => s.setPreset);
  const setMode = useThemeStore((s) => s.setMode);
  useEffect(() => {
    const savedMode = localStorage.getItem("activeMode") as "light" | "dark" | null;
    if (savedMode) setMode(savedMode);
    const savedTheme = localStorage.getItem("activeTheme");
    if (savedTheme) setPreset(savedTheme);
  }, [setPreset, setMode]);
  return null;
}
