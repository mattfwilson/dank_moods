// src/store/theme-store.ts
"use client";
import { create } from "zustand";
import { PRESETS } from "@/lib/themes";
import { applyTheme } from "@/lib/injector";

interface ThemeStore {
  activePreset: string;
  activeMode: "light" | "dark";
  setPreset: (name: string) => void;
  setMode: (mode: "light" | "dark") => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  activePreset: "slate",
  activeMode: "dark",
  setPreset: (name: string) => {
    const preset = PRESETS[name];
    if (!preset) return;
    applyTheme(preset, get().activeMode);
    localStorage.setItem("activeTheme", name);
    set({ activePreset: name });
  },
  setMode: (mode: "light" | "dark") => {
    const preset = PRESETS[get().activePreset];
    if (preset) applyTheme(preset, mode);
    localStorage.setItem("activeMode", mode);
    set({ activeMode: mode });
  },
}));
