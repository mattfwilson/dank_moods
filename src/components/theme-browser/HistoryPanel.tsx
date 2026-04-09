"use client";

import { useThemeStore } from "@/store/theme-store";
import { ExportPopover } from "./ExportPopover";

function relativeTime(timestamp: number): string {
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay === 1) return "Yesterday";
  return `${diffDay}d ago`;
}

export function HistoryPanel() {
  const { history, activePreset, activeMode, restoreFromHistory } =
    useThemeStore();

  return (
    <section>
      <p className="text-sm font-normal text-muted-foreground mb-3">
        History
      </p>
      {history.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-sm text-foreground">No history yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Generated themes will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="history-scroll flex gap-2 overflow-x-auto pb-3">
          {history.map((entry) => {
            const isActive = activePreset === "history:" + entry.id;
            return (
              <div key={entry.id} className="relative flex-shrink-0">
                <button
                  onClick={() => restoreFromHistory(entry.id)}
                  className={[
                    "w-[80px] rounded-md border overflow-hidden cursor-pointer",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "ring-2 ring-primary border-primary"
                      : "border-border hover:border-primary/50",
                  ].join(" ")}
                >
                  <div
                    style={{ backgroundColor: entry.tokens.colors[activeMode].primary }}
                    className="h-[4px] w-full"
                  />
                  <div
                    style={{ backgroundColor: entry.tokens.colors[activeMode].background }}
                    className="h-[4px] w-full"
                  />
                  <div
                    style={{ backgroundColor: entry.tokens.colors[activeMode].accent }}
                    className="h-[4px] w-full"
                  />
                  <div className="px-1 py-1">
                    <p className="text-xs text-muted-foreground text-center">
                      {relativeTime(entry.createdAt)}
                    </p>
                    {entry.costUsd != null && (
                      <p className="text-xs text-muted-foreground text-center">
                        ${entry.costUsd.toFixed(4)}
                      </p>
                    )}
                  </div>
                </button>
                <div className="absolute top-0 right-0">
                  <ExportPopover
                    tokens={entry.tokens}
                    mode={activeMode}
                    showDelete={false}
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
