---
phase: 1
slug: token-schema
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-17
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.0 |
| **Config file** | `vitest.config.ts` — Wave 0 installs |
| **Quick run command** | `vitest run src/__tests__/tokens/` |
| **Full suite command** | `vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `vitest run src/__tests__/tokens/`
- **After every plan wave:** Run `vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 1-01-01 | 01 | 1 | TOK-01 | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-02 | 01 | 1 | TOK-01 | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-03 | 01 | 1 | TOK-01 | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-04 | 01 | 1 | TOK-02 | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-05 | 01 | 1 | TOK-03 | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-06 | 01 | 1 | TOK-04 | unit | `vitest run src/__tests__/tokens/schema.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-07 | 01 | 2 | GEN-06 | unit | `vitest run src/__tests__/tokens/wcag.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-08 | 01 | 2 | GEN-06 | unit | `vitest run src/__tests__/tokens/wcag.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-09 | 01 | 2 | GEN-06 | unit | `vitest run src/__tests__/tokens/wcag.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-10 | 01 | 2 | (converter) | unit | `vitest run src/__tests__/tokens/color.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/__tests__/tokens/schema.test.ts` — stubs for TOK-01 through TOK-04
- [ ] `src/__tests__/tokens/wcag.test.ts` — stubs for GEN-06
- [ ] `src/__tests__/tokens/color.test.ts` — stubs for hex-to-HSL converter
- [ ] `vitest.config.ts` — root-level Vitest config
- [ ] `npm install -D vitest @vitest/ui` — if not already present

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| shadcn/ui injection format (HSL vs OKLCH) | TOK-01 | Phase 2 must confirm which format the project setup uses | Check `tailwind.config.ts` or `global.css` for CSS variable format |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
