---
phase: 3
slug: preview-canvases
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-17
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | vitest.config.ts |
| **Quick run command** | `npx vitest run` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 3-01-01 | 01 | 1 | PREV-01 | unit | `npx vitest run` | ❌ W0 | ⬜ pending |
| 3-01-02 | 01 | 1 | PREV-02 | unit | `npx vitest run` | ❌ W0 | ⬜ pending |
| 3-01-03 | 01 | 2 | PREV-01, PREV-02 | unit | `npx vitest run` | ❌ W0 | ⬜ pending |
| 3-01-04 | 01 | 2 | PREV-03 | unit | `npx vitest run` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/__tests__/LandingCanvas.test.tsx` — stubs for PREV-01
- [ ] `src/components/__tests__/AdminCanvas.test.tsx` — stubs for PREV-02
- [ ] `src/components/__tests__/CanvasTabs.test.tsx` — stubs for PREV-01, PREV-02, PREV-03

*Existing vitest infrastructure in place — only test stubs need creation.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| CSS cascade re-themes canvases instantly on theme switch | PREV-03 | Visual/timing behavior not automatable in jsdom | 1. Open app, 2. Switch theme, 3. Verify canvas colors change without flash or layout shift |
| Light/dark toggle applies correct color set immediately | PREV-03 | Visual color verification requires browser rendering | 1. Toggle light/dark mode, 2. Verify canvas colors match expected mode values |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
