# KICKOFF — fix-audience-tags-notes-and-filters-2026-12-23-rfip

## 1. Header

- **Iteration:** fix-audience-tags-notes-and-filters-2026-12-23-rfip · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `abd960d0fdf0`) · **Process:** full · **Both:** yes
- **Sources:** `intake-files/BRIEF.md` (QA round 5 bugs 7 to 15). The contract is magnozy-be's plan (C1 the direct-message window, C2 any source automation, C4 one tag spelling) — `../magnozy-be/iterations/fix-audience-tags-notes-and-filters-2026-12-23-rfip/plans/routes-final.md`, Route review final 2026-12-23.
- **Date:** 2026-12-23 · **Branch:** `fix/audience-tags-notes-and-filters` at `main` `73c0e5e`
- **Evidence notation:** `U/` = `src/pages/organization/$organizationSlug/audience/`.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-i18n-constants, fe-http-forms-errors, fe-e2e-testids, fe-test-generation).

### Coverage matrix (Step 1)

| File                    | Read fully? | Kind  | Screens/facts it owns                                                                                                                  | In plan at      |
| ----------------------- | ----------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `intake-files/BRIEF.md` | yes         | brief | Manage tags (7), private note (8), tag spelling (9), filters (10, 12), group menu (13), letter avatars (15); 11 and 14 are server only | §6, §9 rows 1–8 |

Delta (Step 2): n/a — initial; `BRIEF.md` is the whole change list, read against the current code.

### Reconciliation — BRIEF ↔ current code (Step 3)

| #   | Fact                          | BRIEF says       | Code says (file:line)                                                                                                                                                                  | Winner | Action           |
| --- | ----------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------------- |
| 1   | A tag change names its groups | before and after | `updateContactTag`, `mergeContactTags` drop the answer (`U/shared/audience-api.ts:166-184`); the delete box has people only (`U/components/ManageTagsDialog/ManageTagsDialog.tsx:134`) | BRIEF  | Row 1            |
| 2   | A note save says its version  | yes              | `ContactPatch` has no `expected_updated_at` (`U/shared/audience-api.ts:80`); the box keeps its mount text (`U/$contactId/components/ContactNote/ContactNote.tsx:31`)                   | BRIEF  | Row 2            |
| 3   | One tag spelling              | composed         | `normalizeTag` has no `normalize('NFC')` (`U/shared/audience-tags.ts:6`)                                                                                                               | BRIEF  | Row 3            |
| 4   | "Sent a message" apart        | yes              | `engAny` and `engMessage` map to one condition (`U/shared/audience-filters.ts:213`)                                                                                                    | BRIEF  | Row 4 (after C1) |
| 5   | Any source automation         | a real rule      | adds nothing (`U/shared/audience-filters.ts:346`, `U/shared/audience-segments.ts:68`)                                                                                                  | BRIEF  | Row 5 (after C2) |
| 6   | The picked group              | stays            | first group with the same rules (`U/components/SegmentMenu/SegmentMenu.tsx:61`)                                                                                                        | BRIEF  | Row 6            |
| 7   | Whole emoji                   | yes              | the joined letters cut by code unit (`U/components/AudienceTable/AudienceCells.tsx:54`, `ContactHeader.tsx:50`, `YouMenu.tsx:153`) and `charAt(0)` in five other avatars               | BRIEF  | Row 7            |

Rebuild-forcing facts (popup shape, mobile behaviour, step sequence, table↔card): the merge box reuses the shared confirm box, as the delete does on every viewport — no RED question.

## 2. Locked decisions

1. Setup, reviews, push — [D1](plans/decisions.md); sides — [D2](plans/decisions.md).
2. Bug 7: names from the saved segments, then the server's warning; a used tag's merge asks first — [D3, D4](plans/decisions.md).
3. Bug 8: a refused save is a conflict only when the note itself changed; the text stays — [D5, D6](plans/decisions.md).
4. Bug 10: the stored old window reads "Any engagement" — [D7](plans/decisions.md).
5. Bug 13: the pick is kept by id — [D8](plans/decisions.md).
6. Bug 15: the whole emoji, one helper for every letter avatar — [D9](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token change.
- **Shell:** n/a — the account menu's letter only.
- **Stores:** none new.
- **Icons:** none new.

## 4. Route / island map

n/a — no new route or screen. Touched: `U/` (`shared/`, `components/ManageTagsDialog/`, `components/SegmentMenu/`, `components/AudienceTable/`, `$contactId/`), `src/locales/*/audience.json`, `src/shared/components/Cells/PersonAvatar/person-name.ts` and the avatars that read a first letter.

## 5. State management map

| Screen       | Server state                                                                 | Client state                                       | URL state | Form state |
| ------------ | ---------------------------------------------------------------------------- | -------------------------------------------------- | --------- | ---------- |
| Manage tags  | the groups each tag is used by, read from the segments while the box is open | which merge is asked                               | unchanged | none       |
| Contact page | the note save sends the version it builds on                                 | the note's base text and conflict flag (component) | unchanged | none       |
| Audience     | unchanged                                                                    | the picked group's id (component)                  | unchanged | none       |

## 6. Per-screen build notes

- **Bug 7 (row 1).** The rename row shows "Used by N saved group(s): names. It will not change." under the field before Save; a merge of a used tag asks in the confirm box; the delete box adds the line. The done message of a rename and a merge carries the same line from `meta.warnings`.
- **Bug 8 (row 2).** Saves run one after another; each sends the last known version. The save waits 600ms after typing, as today.
- **Bug 9 (row 3).** `normalizeTag` composes first, then squeezes, trims, lower-cases and cuts.
- **Bug 10 (row 4).** `engMessage` ↔ `last_direct_message_within_days`; `engAny` ↔ `last_message_within_days`.
- **Bug 12 (row 5).** An empty automation is a `came_in` condition without `value`, in the list and in a segment; read back as the same rule.
- **Bug 13 (row 6).** Pick and save set the id; clear and delete drop it.
- **Bug 15 (row 7).** One helper answers the whole first character.
- Timings: none new.

## 7. Deviations

- None from the brief. Project rules applied: every word a key in every locale; semantic tokens only.
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → the BRIEF acceptance criteria (lines 40–43, 45, 46, 48): each by a colocated Vitest test that fails before the fix and passes after, and by the original steps in the running app. Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; the full visual baseline set; `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                                         | Kind       | Depends on       | Skill/driver                                                                         | Acceptance    | Assignee | Status |
| --- | ------------------------------------------------------------------------------------------------- | ---------- | ---------------- | ------------------------------------------------------------------------------------ | ------------- | -------- | ------ |
| 1   | Bug 7 — Manage tags names the saved groups before and after                                       | structural | —                | fe-kickoff-iteration · fe-i18n-constants · fe-e2e-testids · fe-test-generation       | BRIEF line 40 | Claude   | done   |
| 2   | Bug 8 — a note save never overwrites a newer note                                                 | structural | 1                | fe-kickoff-iteration · fe-http-forms-errors · fe-i18n-constants · fe-test-generation | BRIEF line 41 | Claude   | done   |
| 3   | Bug 9 — a typed tag in one Unicode form                                                           | structural | 1, magnozy-be R1 | fe-kickoff-iteration · fe-test-generation                                            | BRIEF line 42 | Claude   | done   |
| 4   | Bug 10 — "Sent a message" and "Any engagement" apart                                              | structural | magnozy-be R2    | fe-kickoff-iteration · fe-test-generation                                            | BRIEF line 43 | Claude   | done   |
| 5   | Bug 12 — "Source, any automation" filters and saves                                               | structural | 4, magnozy-be R4 | fe-kickoff-iteration · fe-test-generation                                            | BRIEF line 45 | Claude   | done   |
| 6   | Bug 13 — the picked group stays picked                                                            | structural | 5                | fe-kickoff-iteration · fe-test-generation                                            | BRIEF line 46 | Claude   | done   |
| 7   | Bug 15 — whole emoji in every letter avatar                                                       | styling    | —                | fe-kickoff-iteration · fe-test-generation                                            | BRIEF line 48 | Claude   | done   |
| 8   | Static gates, tests, visual baselines, the bugs' steps in the running app, AS-BUILT summary, done | verify     | 1–7              | fe-kickoff-iteration · fe-visual-regression                                          | all green     | Claude   | open   |
