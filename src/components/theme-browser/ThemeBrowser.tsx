"use client";
import { useState, useCallback, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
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
  const [topCollapsed, setTopCollapsed] = useState(false);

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
    <main className={`flex min-h-screen flex-col pb-16 ${topCollapsed ? "pt-0" : "pt-16"} transition-all duration-300`}>
      {/* Collapsible top section */}
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: topCollapsed ? 0 : 2000 }}
      >
        <div className="flex flex-col items-center w-full px-8">
          <div className="flex flex-col items-center w-full max-w-[50%]">
            <h1
              className="text-[2.25rem] font-black leading-[1.1] text-center mb-6 uppercase tracking-wide"
              style={{
                fontFamily: "var(--font-display)",
                background: "linear-gradient(125deg, var(--foreground) 0%, color-mix(in srgb, var(--primary) 85%, var(--foreground)) 50%, var(--primary) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Moodboard Studio
            </h1>

            <PromptPanel />

            <div className="flex gap-2 mt-6">
              <Button
                variant={activeMode === "light" ? "default" : "outline"}
                onClick={() => setMode("light")}
                size="sm"
                aria-label="Light mode"
              >
                <Sun className="w-4 h-4" />
              </Button>
              <Button
                variant={activeMode === "dark" ? "default" : "outline"}
                onClick={() => setMode("dark")}
                size="sm"
                aria-label="Dark mode"
              >
                <Moon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mt-6">
            {generatedTheme && (
              <div className="flex flex-col items-center gap-1">
                <div className="relative">
                  <SwatchCard
                    key="generated"
                    name="generated"
                    isActive={activePreset === "generated"}
                    colors={{
                      primary: generatedTheme.colors[activeMode].primary,
                      background: generatedTheme.colors[activeMode].background,
                      accent: generatedTheme.colors[activeMode].accent,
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
              const swatchColors = {
                primary: preset.colors[activeMode].primary,
                background: preset.colors[activeMode].background,
                accent: preset.colors[activeMode].accent,
              };
              return (
                <SwatchCard
                  key={name}
                  name={name}
                  isActive={activePreset === name}
                  colors={swatchColors}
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

          <div className="w-full mt-6 px-0">
            <HistoryPanel />
          </div>
        </div>
      </div>

      <CanvasTabs collapsed={topCollapsed} onToggleCollapse={() => setTopCollapsed((v) => !v)} />

      <div className="w-full mt-8 space-y-6 px-8">
        <SavedThemesPanel />
      </div>
    </main>
  );
}
