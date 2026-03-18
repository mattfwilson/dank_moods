// src/store/theme-store.ts
"use client";
import { create } from "zustand";
import { PRESETS } from "@/lib/themes";
import { applyTheme } from "@/lib/injector";
import type { ThemeTokens } from "@/lib/tokens";

interface ThemeStore {
  activePreset: string;
  activeMode: "light" | "dark";
  generatedTheme: ThemeTokens | null;
  generatedNarrative: string | null;
  setPreset: (name: string) => void;
  setMode: (mode: "light" | "dark") => void;
  setGeneratedTheme: (tokens: ThemeTokens, narrative: string) => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  activePreset: "slate",
  activeMode: "dark",
  generatedTheme: null,
  generatedNarrative: null,
  setPreset: (name: string) => {
    const preset = PRESETS[name];
    if (!preset) return;
    applyTheme(preset, get().activeMode);
    localStorage.setItem("activeTheme", name);
    set({ activePreset: name });
  },
  setMode: (mode: "light" | "dark") => {
    const { activePreset, generatedTheme } = get();
    if (activePreset === "generated" && generatedTheme) {
      applyTheme(generatedTheme, mode);
    } else {
      const preset = PRESETS[activePreset];
      if (preset) applyTheme(preset, mode);
    }
    localStorage.setItem("activeMode", mode);
    set({ activeMode: mode });
  },
  setGeneratedTheme: (tokens: ThemeTokens, narrative: string) => {
    applyTheme(tokens, get().activeMode);
    set({ generatedTheme: tokens, generatedNarrative: narrative, activePreset: "generated" });
  },
}));
