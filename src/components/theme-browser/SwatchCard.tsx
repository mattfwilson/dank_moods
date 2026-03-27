"use client";

interface SwatchCardProps {
  name: string;
  isActive: boolean;
  lightColors: { primary: string; background: string; accent: string };
  onSelect: (name: string) => void;
}

export function SwatchCard({ name, isActive, lightColors, onSelect }: SwatchCardProps) {
  return (
    <button
      onClick={() => onSelect(name)}
      role="button"
      aria-pressed={isActive}
      aria-label={`${name} theme`}
      className={[
        "w-[60px] rounded-md border overflow-hidden transition-all duration-200 ease-in-out cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isActive
          ? "ring-2 ring-primary border-primary"
          : "border-border hover:border-primary/50 hover:scale-[1.02]",
      ].join(" ")}
    >
      <div style={{ backgroundColor: lightColors.primary }} className="h-3 w-full" />
      <div style={{ height: "1px" }} className="bg-border" />
      <div style={{ backgroundColor: lightColors.background }} className="h-3 w-full" />
      <div style={{ height: "1px" }} className="bg-border" />
      <div style={{ backgroundColor: lightColors.accent }} className="h-3 w-full" />
      <div className="px-1 py-1">
        <p className={`text-[10px] text-center capitalize truncate ${isActive ? "text-foreground font-medium" : "text-muted-foreground"}`}>
          {name}
        </p>
      </div>
    </button>
  );
}
