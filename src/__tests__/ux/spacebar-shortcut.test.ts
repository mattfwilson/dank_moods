// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, cleanup } from "@testing-library/react";
import { useSpacebarShortcut } from "@/hooks/use-spacebar-shortcut";

afterEach(() => {
  cleanup();
});

function fireKey(key: string) {
  document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
}

describe("useSpacebarShortcut", () => {
  it("calls callback when spacebar pressed and body is focused", () => {
    const callback = vi.fn();
    renderHook(() => useSpacebarShortcut(callback, true));

    // Default activeElement is body
    fireKey(" ");
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("does NOT call callback when activeElement is an input", () => {
    const callback = vi.fn();
    renderHook(() => useSpacebarShortcut(callback, true));

    const input = document.createElement("input");
    document.body.appendChild(input);
    input.focus();
    fireKey(" ");
    expect(callback).not.toHaveBeenCalled();
    document.body.removeChild(input);
  });

  it("does NOT call callback when activeElement is a textarea", () => {
    const callback = vi.fn();
    renderHook(() => useSpacebarShortcut(callback, true));

    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);
    textarea.focus();
    fireKey(" ");
    expect(callback).not.toHaveBeenCalled();
    document.body.removeChild(textarea);
  });

  it("does NOT call callback when activeElement is a button", () => {
    const callback = vi.fn();
    renderHook(() => useSpacebarShortcut(callback, true));

    const button = document.createElement("button");
    document.body.appendChild(button);
    button.focus();
    fireKey(" ");
    expect(callback).not.toHaveBeenCalled();
    document.body.removeChild(button);
  });

  it("does NOT call callback for non-space keys", () => {
    const callback = vi.fn();
    renderHook(() => useSpacebarShortcut(callback, true));

    fireKey("a");
    expect(callback).not.toHaveBeenCalled();
  });

  it("does NOT call callback when enabled=false", () => {
    const callback = vi.fn();
    renderHook(() => useSpacebarShortcut(callback, false));

    fireKey(" ");
    expect(callback).not.toHaveBeenCalled();
  });
});
