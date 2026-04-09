# Phase 10: Discussion Log

**Mode:** --auto (all areas auto-selected, recommended defaults chosen)
**Date:** 2026-04-02

---

## Area 1: Font Catalog Format

**Q:** Where does the curated font allowlist live — static JSON in repo vs inline constant?
**Options presented:** Static JSON file in repo | Inline constant in route.ts
**[auto] Selected:** Static JSON file at `src/lib/google-fonts-allowlist.json`
**Reason:** Matches STATE.md pending decision. Enables DRY usage: both system prompt construction and runtime validation import from the same source.

---

## Area 2: Fallback Font Strategy

**Q:** When the LLM outputs a hallucinated font name (not in allowlist), what fallback font is used?
**Options presented:** Per-aesthetic category defaults | Single global default | Map to nearest preset
**[auto] Selected:** Per-aesthetic category defaults
**Reason:** Maintains design intent — serif prompts get a serif fallback, sans-serif prompts get a sans-serif fallback. Clean, predictable behavior.
**Detail:** heading serif → Playfair Display; heading sans → Inter; body serif → Lora; body sans → Inter.

---

## Area 3: System Prompt Restructure

**Q:** How to update SYSTEM_PROMPT for 5 new typography fields (`headingFontFamily`, `bodyFontFamily`, `headingFontWeight`, `bodyFontWeight`, `headingFontStyle`)?
**Options presented:** Separate heading/body font instructions | Keep fontFamilySans as primary and derive others from it
**[auto] Selected:** Separate heading and body instructions clearly; keep fontFamilySans aligned with bodyFontFamily for backward compat; add weight-by-aesthetic table; add explicit italic-eligible font list
**Reason:** Clean separation matches the schema design. Weight table and italic guidance are required by TYPO-05 and TYPO-06.

---

## Area 4: globals.css @theme inline Additions

**Q:** What to add to the @theme inline block to expose --font-display and --font-serif as Tailwind utilities?
**Options presented:** Add both vars | Add only --font-display | Add neither (rely on inline styles only)
**[auto] Selected:** Add both `--font-display: var(--font-display)` and `--font-serif: var(--font-serif)` after existing `--font-sans` entry
**Reason:** Matches Success Criterion 5 from ROADMAP. Follows existing `--font-sans: var(--font-sans)` pattern exactly.

---

*Auto-mode: all selections made without user interaction*
