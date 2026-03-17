"use client";
import { useState } from "react";
import { useThemeStore } from "@/store/theme-store";
import { PRESETS, PRESET_NAMES } from "@/lib/themes";
import { Button } from "@/components/ui/button";
import { SwatchCard } from "./SwatchCard";
import { CanvasTabs } from "./CanvasTabs";

export function ThemeBrowser() {
  const { activePreset, activeMode, setPreset, setMode } = useThemeStore();
  const [applyError, setApplyError] = useState(false);

  const handlePresetSelect = (name: string) => {
    try {
      setPreset(name);
      setApplyError(false);
    } catch {
      setApplyError(true);
    }
  };

  return (
    <main className="flex min-h-screen flex-col px-8 pt-16 pb-16">
      <div className="flex flex-col items-center w-full">
        <h1 className="text-[1.75rem] font-semibold leading-[1.1] text-center text-foreground">
          Moodboard Studio
        </h1>
        <p className="text-sm text-muted-foreground text-center mt-2">
          Pick a preset theme and see it applied instantly.
        </p>

        <div className="flex gap-2 mt-12">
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
    </main>
  );
}
