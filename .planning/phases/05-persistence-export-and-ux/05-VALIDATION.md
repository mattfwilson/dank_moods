---
phase: 5
slug: persistence-export-and-ux
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-20
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ^4.1.0 |
| **Config file** | vitest.config.ts |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 5-01-01 | 01 | 0 | MGT-01, MGT-02, MGT-03 | unit | `npx vitest run src/__tests__/persistence/store-persistence.test.ts -x` | ❌ W0 | ⬜ pending |
| 5-01-02 | 01 | 0 | EXP-01 | unit | `npx vitest run src/__tests__/export/css-variables.test.ts -x` | ❌ W0 | ⬜ pending |
| 5-01-03 | 01 | 0 | EXP-02 | unit | `npx vitest run src/__tests__/export/tailwind-theme.test.ts -x` | ❌ W0 | ⬜ pending |
| 5-01-04 | 01 | 0 | EXP-03 | unit | `npx vitest run src/__tests__/export/style-dictionary.test.ts -x` | ❌ W0 | ⬜ pending |
| 5-01-05 | 01 | 0 | UX-01 | unit | `npx vitest run src/__tests__/ux/spacebar-shortcut.test.ts -x` | ❌ W0 | ⬜ pending |
| 5-01-06 | 01 | 0 | UX-02 | unit | `npx vitest run src/__tests__/ux/url-sharing.test.ts -x` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/__tests__/persistence/store-persistence.test.ts` — stubs for MGT-01, MGT-02, MGT-03
- [ ] `src/__tests__/export/css-variables.test.ts` — stubs for EXP-01
- [ ] `src/__tests__/export/tailwind-theme.test.ts` — stubs for EXP-02
- [ ] `src/__tests__/export/style-dictionary.test.ts` — stubs for EXP-03
- [ ] `src/__tests__/ux/spacebar-shortcut.test.ts` — stubs for UX-01
- [ ] `src/__tests__/ux/url-sharing.test.ts` — stubs for UX-02

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Save dialog opens on "Save" button click | MGT-01 | DOM interaction / browser UI | Click Save button, verify modal appears with name input |
| Theme persists across page reload | MGT-01 | Requires real browser localStorage | Save theme, hard-reload, verify it appears in saved list |
| Restore theme applies to preview canvases | MGT-02 | Visual regression / canvas render | Click saved theme, verify preview updates |
| Prompt history timeline shows color swatches | MGT-03 | Visual verification | Generate 3 themes, verify history entries show swatches |
| CSS variables copy-to-clipboard | EXP-01 | Clipboard API requires browser | Click copy, paste into editor, verify :root block |
| Tailwind config download | EXP-02 | File download requires browser | Click download, verify .js file contents |
| Style Dictionary JSON download | EXP-03 | File download requires browser | Click download, verify W3C DTCG JSON structure |
| Spacebar shortcut fires regeneration | UX-01 | Keyboard event / browser focus | Press spacebar, verify new theme generates |
| Spacebar suppressed in input field | UX-01 | Keyboard focus guard | Focus text input, press spacebar, verify no regeneration |
| URL sharing restores theme | UX-02 | Browser navigation | Copy share URL, open in new tab, verify theme matches |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
