"use client";
import { useState } from "react";
import { LandingPageCanvas } from "./LandingPageCanvas";
import { AdminPanelCanvas } from "./AdminPanelCanvas";

export function CanvasTabs() {
  const [activeTab, setActiveTab] = useState<"landing" | "admin">("landing");

  return (
    <div className="w-full">
      {/* Tab bar */}
      <div className="flex border-b border-border mt-6">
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
      </div>

      {/* Canvas content */}
      {activeTab === "landing" ? <LandingPageCanvas /> : <AdminPanelCanvas />}
    </div>
  );
}
