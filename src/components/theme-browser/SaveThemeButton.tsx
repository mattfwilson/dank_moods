"use client";

import { useState } from "react";
import { Save, Check } from "lucide-react";
import { useThemeStore } from "@/store/theme-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function SaveThemeButton() {
  const { generatedTheme, activePreset, saveTheme } = useThemeStore();
  const [showInput, setShowInput] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const isDisabled = activePreset !== "generated" || !generatedTheme;

  function handleConfirm() {
    if (!name.trim()) {
      setError("Enter a name to save this theme.");
      return;
    }
    saveTheme(name.trim());
    setName("");
    setError("");
    setShowInput(false);
  }

  return (
    <div className="mt-3">
      {!showInput && (
        <Button
          variant="default"
          disabled={isDisabled}
          onClick={() => {
            setShowInput(true);
            setError("");
          }}
        >
          <Save />
          Save theme
        </Button>
      )}
      {showInput && (
        <div>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Theme name"
              className="text-base"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirm();
                if (e.key === "Escape") {
                  setShowInput(false);
                  setName("");
                  setError("");
                }
              }}
              autoFocus
            />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Confirm name"
                  onClick={handleConfirm}
                >
                  <Check />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Confirm name</TooltipContent>
            </Tooltip>
          </div>
          {error && (
            <p className="text-sm text-destructive mt-1">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
