"use client";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { decodeThemeUrl } from "@/lib/export/url-sharing";
import { useThemeStore } from "@/store/theme-store";

export function ThemeUrlLoader() {
  const searchParams = useSearchParams();
  const setGeneratedTheme = useThemeStore((s) => s.setGeneratedTheme);

  useEffect(() => {
    const encoded = searchParams.get("theme");
    if (!encoded) return;
    const tokens = decodeThemeUrl(encoded);
    if (!tokens) return; // silently ignore malformed params
    setGeneratedTheme(tokens, "Shared theme");
  }, [searchParams, setGeneratedTheme]);

  return null;
}
