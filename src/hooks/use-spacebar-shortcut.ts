"use client";
import { useEffect, useRef } from "react";

export function useSpacebarShortcut(onTrigger: () => void, enabled: boolean) {
  const triggerRef = useRef(onTrigger);
  triggerRef.current = onTrigger;

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== " ") return;
      const el = document.activeElement;
      if (!el) return;
      const tag = el.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button") return;
      if (el.hasAttribute("contenteditable")) return;
      e.preventDefault();
      triggerRef.current();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [enabled]);
}
