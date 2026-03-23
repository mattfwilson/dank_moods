// src/store/theme-store.ts
"use client";
import { create } from "zustand";
import { PRESETS } from "@/lib/themes";
import { applyTheme } from "@/lib/injector";
import type { ThemeTokens } from "@/lib/tokens";

export interface SavedTheme {
  id: string;
  name: string;
  tokens: ThemeTokens;
  narrative: string | null;
  savedAt: number;
}

export interface HistoryEntry {
  id: string;
  tokens: ThemeTokens;
  narrative: string | null;
  costUsd: number | null;
  createdAt: number;
}

interface ThemeStore {
  activePreset: string;
  activeMode: "light" | "dark";
  generatedTheme: ThemeTokens | null;
  generatedNarrative: string | null;
  generatedCost: number | null;
  savedThemes: SavedTheme[];
  history: HistoryEntry[];
  setPreset: (name: string) => void;
  setMode: (mode: "light" | "dark") => void;
  setGeneratedTheme: (tokens: ThemeTokens, narrative: string, costUsd?: number | null) => void;
  saveTheme: (name: string) => void;
  deleteTheme: (id: string) => void;
  restoreSavedTheme: (id: string) => void;
  lastPrompt: string;
  setLastPrompt: (prompt: string) => void;
  addToHistory: (tokens: ThemeTokens, narrative: string | null, costUsd?: number | null) => void;
  restoreFromHistory: (id: string) => void;
  loadPersistedData: () => void;
}

function persistSavedThemes(themes: SavedTheme[]): void {
  try {
    localStorage.setItem("dm-saved-themes", JSON.stringify(themes));
  } catch {
    // QuotaExceededError protection
  }
}

function persistHistory(history: HistoryEntry[]): void {
  try {
    localStorage.setItem("dm-history", JSON.stringify(history));
  } catch {
    // QuotaExceededError protection
  }
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  activePreset: "slate",
  activeMode: "dark",
  generatedTheme: null,
  generatedNarrative: null,
  generatedCost: null,
  savedThemes: [],
  history: [],
  lastPrompt: "",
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
  setLastPrompt: (prompt: string) => {
    set({ lastPrompt: prompt });
  },
  setGeneratedTheme: (tokens: ThemeTokens, narrative: string, costUsd?: number | null) => {
    applyTheme(tokens, get().activeMode);
    set({ generatedTheme: tokens, generatedNarrative: narrative, generatedCost: costUsd ?? null, activePreset: "generated" });
    get().addToHistory(tokens, narrative, costUsd);
  },
  saveTheme: (name: string) => {
    const { generatedTheme, generatedNarrative, savedThemes } = get();
    if (!generatedTheme) return;
    const entry: SavedTheme = {
      id: crypto.randomUUID(),
      name,
      tokens: generatedTheme,
      narrative: generatedNarrative,
      savedAt: Date.now(),
    };
    const updated = [...savedThemes, entry];
    persistSavedThemes(updated);
    set({ savedThemes: updated });
  },
  deleteTheme: (id: string) => {
    const updated = get().savedThemes.filter((t) => t.id !== id);
    persistSavedThemes(updated);
    set({ savedThemes: updated });
  },
  restoreSavedTheme: (id: string) => {
    const entry = get().savedThemes.find((t) => t.id === id);
    if (!entry) return;
    applyTheme(entry.tokens, get().activeMode);
    set({
      activePreset: "saved:" + id,
      generatedTheme: entry.tokens,
      generatedNarrative: entry.narrative,
      generatedCost: null,
    });
  },
  addToHistory: (tokens: ThemeTokens, narrative: string | null, costUsd?: number | null) => {
    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      tokens,
      narrative,
      costUsd: costUsd ?? null,
      createdAt: Date.now(),
    };
    const updated = [entry, ...get().history].slice(0, 50);
    persistHistory(updated);
    set({ history: updated });
  },
  restoreFromHistory: (id: string) => {
    const entry = get().history.find((h) => h.id === id);
    if (!entry) return;
    applyTheme(entry.tokens, get().activeMode);
    set({
      activePreset: "history:" + id,
      generatedTheme: entry.tokens,
      generatedNarrative: entry.narrative,
      generatedCost: null,
    });
  },
  loadPersistedData: () => {
    try {
      const savedRaw = localStorage.getItem("dm-saved-themes");
      const historyRaw = localStorage.getItem("dm-history");
      const savedThemes = savedRaw ? JSON.parse(savedRaw) : [];
      const history = historyRaw ? JSON.parse(historyRaw) : [];
      set({ savedThemes, history });
    } catch {
      // Corrupted data protection
    }
  },
}));
