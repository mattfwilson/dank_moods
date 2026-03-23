"use client";
import { useState, useCallback, useEffect } from "react";
import { useThemeStore } from "@/store/theme-store";
import { useSpacebarShortcut } from "@/hooks/use-spacebar-shortcut";
import { PRESETS, PRESET_NAMES } from "@/lib/themes";
import { Button } from "@/components/ui/button";
import { SwatchCard } from "./SwatchCard";
import { CanvasTabs } from "./CanvasTabs";
import { PromptPanel } from "./PromptPanel";
import { SavedThemesPanel } from "./SavedThemesPanel";
import { HistoryPanel } from "./HistoryPanel";
import { ExportPopover } from "./ExportPopover";

export function ThemeBrowser() {
  const { activePreset, activeMode, setPreset, setMode, generatedTheme, generatedNarrative, generatedCost, setGeneratedTheme, lastPrompt, loadPersistedData } = useThemeStore();
  const [applyError, setApplyError] = useState(false);

  useEffect(() => {
    loadPersistedData();
  }, [loadPersistedData]);

  const enabled = !!(lastPrompt || generatedTheme);

  const handleSpacebarGenerate = useCallback(async () => {
    const { lastPrompt: currentPrompt, setGeneratedTheme: setTheme } = useThemeStore.getState();
    if (!currentPrompt) return;
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: currentPrompt }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.error) return;
      setTheme(data.theme, data.narrative ?? "", data.costUsd ?? null);
    } catch { /* silent fail */ }
  }, []);

  useSpacebarShortcut(handleSpacebarGenerate, enabled);

  const handlePresetSelect = (name: string) => {
    try {
      setPreset(name);
      setApplyError(false);
    } catch {
      setApplyError(true);
    }
  };

  return (
    <main className="flex min-h-screen flex-col pt-16 pb-16">
      <div className="flex flex-col items-center w-full px-8">
        <h1 className="text-[1.75rem] font-semibold leading-[1.1] text-center text-foreground">
          Moodboard Studio
        </h1>
        <p className="text-sm text-muted-foreground text-center mt-2">
          Pick a preset theme or describe a mood to generate one.
        </p>

        <PromptPanel />

        <div className="flex gap-2 mt-6">
          <Button
            variant={activeMode === "light" ? "default" : "outline"}
            onClick={() => setMode("light")}
            size="sm"
          >
            Light
          </Button>
          <Button
            variant={activeMode === "dark" ? "default" : "outline"}
            onClick={() => setMode("dark")}
            size="sm"
          >
            Dark
          </Button>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mt-6">
          {generatedTheme && (
            <div className="flex flex-col items-center gap-1">
              <div className="relative">
                <SwatchCard
                  key="generated"
                  name="generated"
                  isActive={activePreset === "generated"}
                  lightColors={{
                    primary: generatedTheme.colors.light.primary,
                    background: generatedTheme.colors.light.background,
                    accent: generatedTheme.colors.light.accent,
                  }}
                  onSelect={() => setGeneratedTheme(generatedTheme, generatedNarrative ?? "")}
                />
                <div className="absolute top-0.5 right-0.5">
                  <ExportPopover tokens={generatedTheme} mode={activeMode} showShare={true} />
                </div>
              </div>
              {generatedCost != null && (
                <p className="text-xs text-muted-foreground">${generatedCost.toFixed(4)}</p>
              )}
            </div>
          )}
          {PRESET_NAMES.map((name) => {
            const preset = PRESETS[name];
            const lightColors = {
              primary: preset.colors.light.primary,
              background: preset.colors.light.background,
              accent: preset.colors.light.accent,
            };
            return (
              <SwatchCard
                key={name}
                name={name}
                isActive={activePreset === name}
                lightColors={lightColors}
                onSelect={handlePresetSelect}
              />
            );
          })}
        </div>

        {applyError && (
          <p className="mt-2 text-sm text-destructive">
            Theme could not be applied. Using default.
          </p>
        )}
      </div>

      <CanvasTabs />

      <div className="w-full mt-8 space-y-6 px-8">
        <SavedThemesPanel />
        <HistoryPanel />
      </div>
    </main>
  );
}
