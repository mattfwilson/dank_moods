// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock applyTheme before importing the store
vi.mock("@/lib/injector", () => ({
  applyTheme: vi.fn(),
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};
vi.stubGlobal("localStorage", mockLocalStorage);

import { useThemeStore } from "@/store/theme-store";
import { applyTheme } from "@/lib/injector";
import { slate } from "@/lib/themes";

const fixtureTokens = slate;

beforeEach(() => {
  vi.clearAllMocks();
  // Reset store state
  useThemeStore.setState({
    activePreset: "slate",
    activeMode: "dark",
    generatedTheme: null,
    generatedNarrative: null,
    savedThemes: [],
    history: [],
  });
});

describe("saveTheme", () => {
  it("adds a SavedTheme entry when generatedTheme is set", () => {
    useThemeStore.getState().setGeneratedTheme(fixtureTokens, "test narrative");
    vi.clearAllMocks(); // clear applyTheme call from setGeneratedTheme

    useThemeStore.getState().saveTheme("My Theme");

    const { savedThemes } = useThemeStore.getState();
    expect(savedThemes).toHaveLength(1);
    expect(savedThemes[0].name).toBe("My Theme");
    expect(savedThemes[0].tokens).toEqual(fixtureTokens);
    expect(savedThemes[0].id).toBeDefined();
    expect(typeof savedThemes[0].savedAt).toBe("number");
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      "dm-saved-themes",
      expect.any(String)
    );
  });

  it("does nothing when generatedTheme is null", () => {
    useThemeStore.getState().saveTheme("My Theme");

    const { savedThemes } = useThemeStore.getState();
    expect(savedThemes).toHaveLength(0);
    expect(mockLocalStorage.setItem).not.toHaveBeenCalledWith(
      "dm-saved-themes",
      expect.any(String)
    );
  });
});

describe("deleteTheme", () => {
  it("removes entry by id and persists", () => {
    useThemeStore.getState().setGeneratedTheme(fixtureTokens, "test");
    useThemeStore.getState().saveTheme("Theme A");
    const id = useThemeStore.getState().savedThemes[0].id;
    vi.clearAllMocks();

    useThemeStore.getState().deleteTheme(id);

    expect(useThemeStore.getState().savedThemes).toHaveLength(0);
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      "dm-saved-themes",
      expect.any(String)
    );
  });
});

describe("restoreSavedTheme", () => {
  it("calls applyTheme with saved entry tokens and current mode", () => {
    useThemeStore.getState().setGeneratedTheme(fixtureTokens, "test");
    useThemeStore.getState().saveTheme("Theme A");
    const id = useThemeStore.getState().savedThemes[0].id;
    vi.clearAllMocks();

    useThemeStore.getState().restoreSavedTheme(id);

    expect(applyTheme).toHaveBeenCalledWith(fixtureTokens, "dark");
    expect(useThemeStore.getState().activePreset).toBe(`saved:${id}`);
  });
});

describe("addToHistory", () => {
  it("appends entry with id, tokens, narrative, createdAt and persists", () => {
    useThemeStore.getState().addToHistory(fixtureTokens, "a narrative");

    const { history } = useThemeStore.getState();
    expect(history).toHaveLength(1);
    expect(history[0].tokens).toEqual(fixtureTokens);
    expect(history[0].narrative).toBe("a narrative");
    expect(history[0].id).toBeDefined();
    expect(typeof history[0].createdAt).toBe("number");
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      "dm-history",
      expect.any(String)
    );
  });

  it("caps history at 50 entries, evicting oldest", () => {
    // Fill with 50 entries
    for (let i = 0; i < 50; i++) {
      useThemeStore.getState().addToHistory(fixtureTokens, `narrative ${i}`);
    }
    expect(useThemeStore.getState().history).toHaveLength(50);

    // Add one more
    useThemeStore.getState().addToHistory(fixtureTokens, "narrative 50");

    const { history } = useThemeStore.getState();
    expect(history).toHaveLength(50);
    // Newest should be first (prepended)
    expect(history[0].narrative).toBe("narrative 50");
  });
});

describe("restoreFromHistory", () => {
  it("calls applyTheme with history entry tokens and current mode", () => {
    useThemeStore.getState().addToHistory(fixtureTokens, "test narrative");
    const id = useThemeStore.getState().history[0].id;
    vi.clearAllMocks();

    useThemeStore.getState().restoreFromHistory(id);

    expect(applyTheme).toHaveBeenCalledWith(fixtureTokens, "dark");
  });
});

describe("loadPersistedData", () => {
  it("hydrates savedThemes and history from localStorage", () => {
    const savedThemes = [
      { id: "abc", name: "Test", tokens: fixtureTokens, narrative: null, savedAt: Date.now() },
    ];
    const history = [
      { id: "def", tokens: fixtureTokens, narrative: "hi", createdAt: Date.now() },
    ];

    mockLocalStorage.getItem.mockImplementation((key: string) => {
      if (key === "dm-saved-themes") return JSON.stringify(savedThemes);
      if (key === "dm-history") return JSON.stringify(history);
      return null;
    });

    useThemeStore.getState().loadPersistedData();

    expect(useThemeStore.getState().savedThemes).toEqual(savedThemes);
    expect(useThemeStore.getState().history).toEqual(history);
  });
});
