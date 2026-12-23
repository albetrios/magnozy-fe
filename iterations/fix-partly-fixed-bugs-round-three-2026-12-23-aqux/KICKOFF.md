# KICKOFF — fix-partly-fixed-bugs-round-three-2026-12-23-aqux

## 1. Header

- **Iteration:** `fix-partly-fixed-bugs-round-three-2026-12-23-aqux` · **Process:** lite · **Both:** yes · **Baseline:** none · no drop
  placed (planned from the owner's prompts of 2026-12-23)
- **Branch:** `fix/r3-partly-bugs` from `main` `85642cd`
- **Contract:** magnozy-be's plan, `../magnozy-be/iterations/fix-partly-fixed-bugs-round-three-2026-12-23-aqux/plans/decisions.md`. No route
  changes.

## 2. Goal and scope

The live re-test of QA round 3 left five bugs only partly fixed. A bug is done only when all its checks pass.

- **In scope:** 16 and 24 (one hole: a hello that promises a link), 29 (an ended login on the automation's page), 31
  (Getting started after a sign-out; "Show me around" at once). Bug 22 is magnozy-be's.
- **Out of scope:** the leftovers and side finds of the re-test; the owner picks from a list afterwards.

## 3. Ledger

| #   | Row                                                                            | Depends on | Done when                                                                                |
| --- | ------------------------------------------------------------------------------ | ---------- | ---------------------------------------------------------------------------------------- |
| 1   | Bugs 16 and 24 — the ready-made hello or follow text promises a link           | —          | builder and list refuse Go live without a link anywhere; the owner's own words stay free |
| 2   | Bug 29 — the Problems card shows the account's problem                         | —          | an ended login shows its reason and Reconnect; other automations' problems never show    |
| 3   | Bug 31 — the card and its menu item outlive a sign-out; Show me around at once | —          | both are there after signing in again; the tour starts on the click, twice               |
| 4   | Close — every test, lint, type check, the build, review, freeze, pull request  | 1–3        | all green                                                                                |

Rows 1–3 touch separate files and run in parallel lanes.

## 4. Verification

Each row: its own tests, failing before and passing after. Close: `pnpm health`, every test, the build.
