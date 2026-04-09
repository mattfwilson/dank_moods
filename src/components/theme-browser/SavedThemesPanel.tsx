"use client";

import { useThemeStore } from "@/store/theme-store";
import { ExportPopover } from "./ExportPopover";

export function SavedThemesPanel() {
  const { savedThemes, activePreset, activeMode, restoreSavedTheme, deleteTheme } =
    useThemeStore();

  return (
    <section>
      <p className="text-sm font-normal text-muted-foreground mb-3">
        Saved Themes
      </p>
      {savedThemes.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-sm text-foreground">No saved themes</p>
          <p className="text-sm text-muted-foreground mt-1">
            Generate a theme and save it to build your collection.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-4">
          {savedThemes.map((entry) => {
            const isActive = activePreset === "saved:" + entry.id;
            return (
              <div key={entry.id} className="relative">
                <button
                  onClick={() => restoreSavedTheme(entry.id)}
                  className={[
                    "w-[120px] rounded-md border overflow-hidden cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "ring-2 ring-primary border-primary"
                      : "border-border hover:border-primary/50",
                  ].join(" ")}
                >
                  <div
                    style={{ backgroundColor: entry.tokens.colors[activeMode].primary }}
                    className="h-6 w-full"
                  />
                  <div style={{ height: "1px" }} className="bg-border" />
                  <div
                    style={{ backgroundColor: entry.tokens.colors[activeMode].background }}
                    className="h-6 w-full"
                  />
                  <div style={{ height: "1px" }} className="bg-border" />
                  <div
                    style={{ backgroundColor: entry.tokens.colors[activeMode].accent }}
                    className="h-6 w-full"
                  />
                  <div className="px-2 py-1">
                    <p className="text-sm text-center truncate">{entry.name}</p>
                  </div>
                </button>
                <div className="absolute top-0.5 right-0.5">
                  <ExportPopover
                    tokens={entry.tokens}
                    mode={activeMode}
                    showDelete={true}
                    onDelete={() => deleteTheme(entry.id)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
