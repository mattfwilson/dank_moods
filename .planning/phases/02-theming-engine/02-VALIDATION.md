---
phase: 2
slug: theming-engine
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-17
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | vitest.config.ts |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run --reporter=verbose` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run --reporter=verbose`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 2-01-01 | 01 | 0 | GEN-03 | unit | `npx vitest run src/lib/color.test.ts` | ❌ W0 | ⬜ pending |
| 2-01-02 | 01 | 1 | GEN-03 | unit | `npx vitest run src/lib/theme-injector.test.ts` | ❌ W0 | ⬜ pending |
| 2-01-03 | 01 | 1 | GEN-03 | unit | `npx vitest run src/lib/theme-injector.test.ts` | ❌ W0 | ⬜ pending |
| 2-02-01 | 02 | 1 | GEN-03 | unit | `npx vitest run src/store/theme.test.ts` | ❌ W0 | ⬜ pending |
| 2-02-02 | 02 | 2 | GEN-04 | unit | `npx vitest run src/store/theme.test.ts` | ❌ W0 | ⬜ pending |
| 2-03-01 | 03 | 2 | GEN-04 | manual | n/a — visual/FOUC | n/a | ⬜ pending |
| 2-03-02 | 03 | 2 | GEN-04 | manual | n/a — browser reload | n/a | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/lib/theme-injector.test.ts` — stubs for GEN-03 (hex→OKLCH injection, `setProperty` calls on `:root`)
- [ ] `src/store/theme.test.ts` — stubs for GEN-03, GEN-04 (preset selection, persistence round-trip)
- [ ] `// @vitest-environment jsdom` at top of `theme-injector.test.ts` — required for `document.documentElement` access

*Note: vitest must be configured with jsdom environment for injector tests.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| FOUC prevention on reload | GEN-04 | Requires browser reload observation | 1. Apply a non-default theme. 2. Hard-reload (Ctrl+Shift+R). 3. Confirm no white/default flash before themed styles appear. |
| Offline preset browsing | GEN-03 | Requires network isolation | 1. Open DevTools → Network → Offline. 2. Reload page. 3. Confirm all 6+ preset themes are visible and selectable without errors. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
