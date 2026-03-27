"use client";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { LandingPageCanvas } from "./LandingPageCanvas";
import { AdminPanelCanvas } from "./AdminPanelCanvas";

interface CanvasTabsProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function CanvasTabs({ collapsed, onToggleCollapse }: CanvasTabsProps) {
  const [activeTab, setActiveTab] = useState<"landing" | "admin">("landing");

  return (
    <div className="w-full">
      {/* Tab bar */}
      <div className="flex items-center border-b border-border mt-6">
        <button
          onClick={() => setActiveTab("landing")}
          className={
            activeTab === "landing"
              ? "px-4 py-2 text-sm font-medium border-b-2 border-primary text-foreground cursor-pointer"
              : "px-4 py-2 text-sm font-medium text-muted-foreground cursor-pointer"
          }
        >
          Landing Page
        </button>
        <button
          onClick={() => setActiveTab("admin")}
          className={
            activeTab === "admin"
              ? "px-4 py-2 text-sm font-medium border-b-2 border-primary text-foreground cursor-pointer"
              : "px-4 py-2 text-sm font-medium text-muted-foreground cursor-pointer"
          }
        >
          Admin Panel
        </button>

        {/* Collapse toggle in tab bar */}
        <button
          onClick={onToggleCollapse}
          className="ml-auto mr-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer px-2 py-1"
        >
          {collapsed ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Show controls
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Hide controls
            </>
          )}
        </button>
      </div>

      {/* Canvas content */}
      {activeTab === "landing" ? <LandingPageCanvas /> : <AdminPanelCanvas />}
    </div>
  );
}
