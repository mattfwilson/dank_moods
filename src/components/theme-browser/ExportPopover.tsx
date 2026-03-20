"use client";

import { useState } from "react";
import { MoreHorizontal, Clipboard, Check, Download, Link2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  formatCssVariables,
  formatTailwindConfig,
  formatStyleDictionary,
  copyToClipboard,
  downloadFile,
  encodeThemeUrl,
} from "@/lib/export";
import type { ThemeTokens } from "@/lib/tokens";

interface ExportPopoverProps {
  tokens: ThemeTokens;
  mode: "light" | "dark";
  showDelete?: boolean;
  onDelete?: () => void;
  showShare?: boolean;
}

export function ExportPopover({
  tokens,
  mode,
  showDelete = false,
  onDelete,
  showShare = true,
}: ExportPopoverProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  function markCopied(field: string) {
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  }

  async function handleCopyCss() {
    await copyToClipboard(formatCssVariables(tokens, mode));
    markCopied("css");
  }

  function handleDownloadTailwind() {
    downloadFile(
      formatTailwindConfig(tokens, mode),
      "moodboard-tailwind.config.js",
      "text/javascript"
    );
  }

  function handleDownloadJson() {
    downloadFile(
      JSON.stringify(formatStyleDictionary(tokens, mode), null, 2),
      "moodboard-tokens.json",
      "application/json"
    );
  }

  async function handleShareUrl() {
    await copyToClipboard(
      window.location.origin + "?theme=" + encodeThemeUrl(tokens)
    );
    markCopied("share");
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Export options"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          {/* CSS copy */}
          <div className="flex flex-col items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Copy CSS variables"
                  onClick={handleCopyCss}
                >
                  {copiedField === "css" ? <Check className="text-green-500" /> : <Clipboard />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copy CSS variables</TooltipContent>
            </Tooltip>
            <span className="text-xs text-muted-foreground">CSS</span>
          </div>

          {/* Tailwind download */}
          <div className="flex flex-col items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Download Tailwind config"
                  onClick={handleDownloadTailwind}
                >
                  <Download />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download Tailwind config</TooltipContent>
            </Tooltip>
            <span className="text-xs text-muted-foreground">Tailwind</span>
          </div>

          {/* JSON download */}
          <div className="flex flex-col items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Download tokens JSON"
                  onClick={handleDownloadJson}
                >
                  <Download />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download tokens JSON</TooltipContent>
            </Tooltip>
            <span className="text-xs text-muted-foreground">JSON</span>
          </div>

          {/* Share URL */}
          {showShare !== false && (
            <div className="flex flex-col items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Copy share URL"
                    onClick={handleShareUrl}
                  >
                    {copiedField === "share" ? <Check className="text-green-500" /> : <Link2 />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy share URL</TooltipContent>
              </Tooltip>
              <span className="text-xs text-muted-foreground">Share</span>
            </div>
          )}

          {/* Delete */}
          {showDelete && onDelete && (
            <div className="flex flex-col items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete saved theme"
                    className="text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete();
                    }}
                  >
                    <Trash2 />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete saved theme</TooltipContent>
              </Tooltip>
              <span className="text-xs text-muted-foreground">Delete</span>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
