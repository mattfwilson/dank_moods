---
phase: 4
slug: llm-generation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-18
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | vitest.config.ts |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run --reporter=verbose` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run --reporter=verbose`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 4-01-01 | 01 | 1 | GEN-01 | unit | `npx vitest run --reporter=verbose` | ❌ W0 | ⬜ pending |
| 4-01-02 | 01 | 1 | GEN-01 | unit | `npx vitest run --reporter=verbose` | ❌ W0 | ⬜ pending |
| 4-01-03 | 01 | 1 | GEN-02 | unit | `npx vitest run --reporter=verbose` | ❌ W0 | ⬜ pending |
| 4-02-01 | 02 | 2 | GEN-05 | unit | `npx vitest run --reporter=verbose` | ❌ W0 | ⬜ pending |
| 4-02-02 | 02 | 2 | GEN-02 | manual | N/A — image upload | N/A | ⬜ pending |
| 4-02-03 | 02 | 2 | GEN-05 | unit | `npx vitest run --reporter=verbose` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `__tests__/llm-generation/api-route.test.ts` — stubs for GEN-01 (API route validation, structured output)
- [ ] `__tests__/llm-generation/theme-validator.test.ts` — stubs for GEN-05 (error recovery, fallback logic)
- [ ] `__tests__/llm-generation/store.test.ts` — stubs for generated theme sentinel in store

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Image upload causes generated theme to reflect visual mood | GEN-02 | Requires visual inspection of generated colors against reference image | Upload an image with a dominant color (e.g. sunset orange), submit prompt, verify generated palette reflects that mood |
| Streaming progress indicator visible during generation | GEN-01 | Requires UI observation of loading state transitions | Submit prompt, observe that a progress indicator appears before result arrives |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
