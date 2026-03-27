---
phase: 07-schema-extension
plan: "01"
subsystem: token-schema
tags: [tdd, red-state, typography, schema, tests]
dependency_graph:
  requires: []
  provides: [TYPO-01-tests, TYPO-02-tests, RED-state-for-07-02]
  affects: [src/__tests__/tokens/schema.test.ts]
tech_stack:
  added: []
  patterns: [TDD-RED, Zod-safeParse, vitest-describe]
key_files:
  created: []
  modified:
    - src/__tests__/tokens/schema.test.ts
decisions:
  - "validTheme fixture left unchanged — backward-compat test parses original fixture against new schema to verify defaults"
  - "validThemeWithTypo created as separate fixture — spreads validTheme.typography + 5 new fields, not merged into validTheme"
  - "5 tests fail (defaults + bodyFontWeight floor) confirming RED state; 6 boundary tests pass because Zod strips unknown keys"
metrics:
  duration: "3min"
  completed_date: "2026-03-27"
  tasks_completed: 1
  files_changed: 1
requirements:
  - TYPO-01
  - TYPO-02
---

# Phase 7 Plan 1: Schema Extension TDD RED State Summary

**One-liner:** Failing TDD stubs for 5 new typography fields (headingFontFamily, bodyFontFamily, headingFontWeight, bodyFontWeight, headingFontStyle) and the bodyFontWeight >= 300 legibility floor.

## What Was Built

Added two new `describe` blocks to `src/__tests__/tokens/schema.test.ts`:

**TYPO-01 block (7 tests):** Tests for all 5 new typography extension fields with boundary checks on headingFontWeight (100/900) and headingFontStyle ("italic"). Includes backward-compat test asserting that the existing `validTheme` fixture (no new fields) still parses successfully with defaults applied.

**TYPO-02 block (4 tests):** Tests for the bodyFontWeight legibility floor — rejecting values below 300 (e.g., 200 and 100), accepting the boundary value 300 and ceiling 900.

## Test Results

**Pre-existing TOK-01 through TOK-04 tests: 11/11 PASS (unchanged)**

**New TYPO-01 tests: 4/7 pass, 3/7 fail (RED)**
- FAIL: "backfills defaults when new fields are missing" — `headingFontFamily` is `undefined` not `"Inter"`
- FAIL: "parsed output includes headingFontWeight default of 700" — field is `undefined`
- FAIL: "parsed output includes headingFontStyle default of 'normal'" — field is `undefined`
- PASS: Tests for explicit new fields and boundary values (Zod strips unknown fields, so safeParse succeeds)

**New TYPO-02 tests: 2/4 pass, 2/4 fail (RED)**
- FAIL: "rejects bodyFontWeight below 300 (e.g. 200)" — Zod strips `bodyFontWeight` field, parse succeeds
- FAIL: "rejects bodyFontWeight of 100" — same reason
- PASS: Acceptance tests (200/300/900) — again, unknown field stripped so parse succeeds

**Total: 5 failing, 17 passing — RED state confirmed.**

## Commits

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add failing TYPO-01/TYPO-02 test stubs | 2a08df5 | src/__tests__/tokens/schema.test.ts |

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — this plan creates test stubs (intentionally incomplete tests for RED state), not code stubs. The failing tests are the expected output.

## Self-Check: PASSED

- [x] `src/__tests__/tokens/schema.test.ts` exists and contains `describe("themeTokensSchema -- TYPO-01`
- [x] File contains `describe("themeTokensSchema -- TYPO-02`
- [x] File contains `headingFontFamily: "Playfair Display"`
- [x] File contains `bodyFontWeight: 200`
- [x] File contains `bodyFontWeight: 300`
- [x] File contains `headingFontStyle: "italic"`
- [x] 11 pre-existing tests PASS
- [x] 5 new tests FAIL (RED state)
- [x] `validTheme` fixture unchanged (no new fields added)
- [x] Commit 2a08df5 exists
