---
phase: 6
slug: deployment
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-24
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.0 |
| **Config file** | vitest.config.ts |
| **Quick run command** | `npm test` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run build` (ensures no build regressions)
- **After every plan wave:** Run `npm test` (existing suite must stay green)
- **Before `/gsd:verify-work`:** Full manual smoke test on live URL
- **Max feedback latency:** ~60 seconds (build)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 6-01-01 | 01 | 1 | DEP-01 | build | `npx next build` | ✅ | ⬜ pending |
| 6-01-02 | 01 | 1 | DEP-01 | manual | Vercel CLI deploy + smoke test | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

None — deployment verification is inherently manual (checking a live URL). The build step (`npx next build`) serves as the automated gate. No new test files needed.

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| App loads at Vercel URL | DEP-01 | Requires live deployment | Open URL, verify page loads |
| LLM generation works in prod | DEP-01 | Requires live API + env var | Type mood, click Generate, verify theme |
| Theme persistence works in prod | DEP-01 | Requires live localStorage | Save theme, reload page, verify restored |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
