"use client";
import { useState, useRef } from "react";
import { useThemeStore } from "@/store/theme-store";
import { Loader2, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SaveThemeButton } from "./SaveThemeButton";

function readFileAsBase64(file: File): Promise<{ data: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const [prefix, data] = result.split(",");
      const mediaType = prefix.split(":")[1].split(";")[0];
      resolve({ data, mediaType });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function PromptPanel() {
  const [prompt, setPrompt] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileSizeError, setFileSizeError] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const { setGeneratedTheme, setLastPrompt, generatedNarrative } = useThemeStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(file: File) {
    if (file.size > 3 * 1024 * 1024) {
      setFileSizeError(true);
      return;
    }
    setFileSizeError(false);
    setAttachedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setApiError(null);
    try {
      let base64Image: string | undefined;
      let mediaType: string | undefined;
      if (attachedFile) {
        const result = await readFileAsBase64(attachedFile);
        base64Image = result.data;
        mediaType = result.mediaType;
      }
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), base64Image, mediaType }),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      console.log("[generate] client data:", data);
      if (data.error) throw new Error(data.error);
      setGeneratedTheme(data.theme, data.narrative ?? "", data.costUsd ?? null);
      setLastPrompt(prompt.trim());
    } catch {
      setApiError("Generation unavailable — check your connection or API key");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = () => setIsDragOver(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleFileSelect(file);
  };

  return (
    <div className="w-full mb-8">
      <div className="flex gap-3 items-start">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe a mood, aesthetic, or feeling..."
          className="flex-1 min-h-[44px] resize-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleGenerate();
            }
          }}
        />
        <Button
          variant="default"
          size="default"
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          aria-label={isGenerating ? "Generating theme" : "Generate theme"}
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Generating
            </>
          ) : (
            "Generate"
          )}
        </Button>
      </div>

      {!attachedFile ? (
        <div
          role="button"
          tabIndex={0}
          className={`mt-3 flex items-center justify-center h-12 rounded-md border border-dashed cursor-pointer ${
            isDragOver ? "border-primary bg-muted/80" : "border-input bg-muted"
          }`}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-label="Attach reference image"
        >
          <ImagePlus className="h-4 w-4 mr-2 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Drag an image here or click to browse
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileSelect(f);
            }}
          />
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-3">
          <img
            src={previewUrl!}
            alt="Attached image"
            className="h-12 w-12 object-cover rounded-sm flex-shrink-0"
          />
          <span className="text-sm text-muted-foreground truncate max-w-[200px]">
            {attachedFile.name}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setAttachedFile(null);
              setPreviewUrl(null);
              setFileSizeError(false);
            }}
            aria-label="Remove attached image"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {fileSizeError && (
        <p className="mt-1 text-sm text-destructive">
          Image too large — use an image under 3 MB
        </p>
      )}

      {generatedNarrative && (
        <section
          aria-label="Theme Narrative"
          className="mt-4 rounded-md bg-muted px-4 py-3 animate-in fade-in duration-300"
        >
          <p className="text-sm font-semibold text-foreground mb-1">Theme Narrative</p>
          <p className="text-base text-muted-foreground leading-relaxed">{generatedNarrative}</p>
        </section>
      )}

      <SaveThemeButton />

      {apiError && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {apiError}
        </p>
      )}
    </div>
  );
}
