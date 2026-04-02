---
phase: 10
slug: llm-system-prompt-and-css-bridge
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-02
---

# Phase 10 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | vitest.config.ts |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 10-01-01 | 01 | 0 | TYPO-04 | unit | `npx vitest run src/lib/font-validation` | ❌ W0 | ⬜ pending |
| 10-01-02 | 01 | 0 | TYPO-08 | unit | `npx vitest run src/lib/font-validation` | ❌ W0 | ⬜ pending |
| 10-02-01 | 02 | 1 | TYPO-03 | unit | `npx vitest run src/app/api/generate` | ✅ | ⬜ pending |
| 10-02-02 | 02 | 1 | TYPO-05 | unit | `npx vitest run src/app/api/generate` | ✅ | ⬜ pending |
| 10-02-03 | 02 | 1 | TYPO-06 | unit | `npx vitest run src/app/api/generate` | ✅ | ⬜ pending |
| 10-03-01 | 03 | 1 | TYPO-08 | unit | `npx vitest run src/lib/font-validation` | ✅ | ⬜ pending |
| 10-04-01 | 04 | 2 | CSS-Bridge | manual | inspect devtools | n/a | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/lib/__tests__/font-validation.test.ts` — failing stubs for allowlist validation, fallback logic (TYPO-04, TYPO-08)
- [ ] `src/lib/google-fonts-allowlist.json` — must exist before any import compiles (TYPO-04)

*Wave 0 creates both the allowlist JSON and failing test stubs before implementation.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `font-display` and `font-serif` Tailwind utilities render correct font | TYPO-08 (CSS bridge) | Requires browser render; Tailwind CSS variable resolution can't be unit-tested | Apply any theme, open DevTools, verify `font-display` and `font-serif` utilities compute to correct font family |
| LLM returns allowlist-compliant font names for aesthetic prompts | TYPO-03 | Requires live API call; output is non-deterministic | Send prompts with "brutalist", "romantic", "minimal" cues; verify returned `headingFontFamily` matches a name from the allowlist |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
