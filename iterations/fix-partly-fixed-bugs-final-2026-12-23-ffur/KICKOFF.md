# KICKOFF — fix-partly-fixed-bugs-final-2026-12-23-ffur

## 1. Header

- **Iteration:** `fix-partly-fixed-bugs-final-2026-12-23-ffur` · **Process:** lite · **Both:** yes · **Baseline:** none · no drop
  placed (planned from the owner's prompts of 2026-12-23)
- **Branch:** `fix/r2-partly-final` from `main` `f5d928d`
- **Contract:** magnozy-be's plan, `../magnozy-be/iterations/fix-partly-fixed-bugs-final-2026-12-23-ffur/plans/decisions.md`. No route
  changes.

## 2. Goal and scope

A live QA re-test found the cases that five "partly fixed" bugs of round 2 still miss, and the owner added round 3 bug 5.
A bug is done only when all its checks pass.

- **In scope:** 62 (the Inbox list on return), 30 (old short email links), 35 (the builder and the list row), 51 (checks),
  round 3 bug 5 (the phone media view opens behind the chat).
- **Out of scope:** everything else; a pull request and a merge (D2).

## 3. Ledger

| #   | Row                                                                                                   | Depends on    | Done when                                                                                                  |
| --- | ----------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| 1   | Bug 62 — the list is read again each time the Inbox opens; the changes check uses the server's cursor | —             | leave → DM → return shows the chat; DM just before opening; DM while inside; counts equal the list         |
| 2   | Bug 30 — the 8 old short links open their page in the current workspace                               | —             | a test per form; unknown links stay "Page not found"                                                       |
| 3   | Bug 35 — no write path saves a hidden hello; the row shows the real first step                        | magnozy-be R1 | tests for every start without a hello, and for those with one                                              |
| 4   | Bug 51 — no website text or code builds the export headers from keys                                  | magnozy-be R4 | checked                                                                                                    |
| 5   | Round 3 bug 5 — one shared layer order; the media view above the phone chat                           | 1             | on top at 390x844 for every tile and overlay; close, Back, Esc keep chat and place; 768 and 1280 unchanged |
| 6   | Close — every test, lint, type check, the build, review, freeze, push                                 | 1–5           | all green                                                                                                  |

## 4. Verification

Each row: its own tests, failing before and passing after, and a real browser. Close: `pnpm health`, every test, the build.
