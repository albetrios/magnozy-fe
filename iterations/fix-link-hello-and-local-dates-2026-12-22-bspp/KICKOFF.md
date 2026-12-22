# KICKOFF — fix-link-hello-and-local-dates-2026-12-22-bspp

## 1. Header

- **Iteration:** fix-link-hello-and-local-dates-2026-12-22-bspp · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `ac5ac8bb8831`) · **Process:** full
- **Sources:** `intake-files/BRIEF.md` (bugs 2, 25, 35 and 40 of QA round 2, 19 Dec 2026). Website only — magnozy-be already answers what every fix needs ([D2](plans/decisions.md)); the contract read is magnozy-be's automation read (`link_url`, built by `buildAutomationLinkUrl`) and the broadcast send route (`scheduled_at`, an instant).
- **Date:** 2026-12-22 · **Branch:** `fix/link-hello-and-local-dates`
- **Evidence notation:** `file:line` in this repository unless named magnozy-be. `A/` = `src/pages/organization/$organizationSlug/automations/`; `E/` = `A/$automationId/edit/`; `B/` = `src/pages/organization/$organizationSlug/broadcasts/`.
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration (fe-i18n-constants for new keys, fe-test-generation for colocated tests, fe-e2e-testids for new test ids, fe-locale-formatting for the zone).

### Coverage matrix (Step 1)

| File                    | Read fully? | Kind  | Screens/facts it owns                                                                                                                       | In plan at          |
| ----------------------- | ----------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `intake-files/BRIEF.md` | yes         | brief | Hidden hello (bug 35); link and QR step (bug 40); broadcast time zone (bug 2); date-and-time picker's Today (bug 25); 9 acceptance criteria | §6, §8, §9 rows 1–5 |

Delta (Step 2): n/a — initial; `BRIEF.md` is the whole change list, read against the current code.

### Reconciliation — BRIEF ↔ current code (Step 3)

| #   | Fact                             | BRIEF says                      | Code says (file:line)                                                                                                                                       | Winner | Action    |
| --- | -------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | --------- |
| 1   | Which starts have a hello        | one rule                        | two that disagree: `NO_HELLO` (`A/shared/start-catalog.ts`, all but 4) and `railSteps` (`E/edit.rail.ts`, comments and `dm_keyword` only)                   | BRIEF  | Row 1     |
| 2   | What a save stores               | off when the start has no hello | `on: values.helloOn` whatever the start (`E/edit.mapping.ts` `toWriteBody`)                                                                                 | BRIEF  | Row 1     |
| 3   | Preview and go-live checks       | show no hello                   | already follow `railSteps` (`E/preview-bubbles.ts`, `E/edit.validation.ts:126`)                                                                             | —      | no change |
| 4   | The finished link                | shown after save                | answered as `link_url`, not read (`E/edit.contracts.ts` `automationDetailWire`); step is only a text box (`E/components/RefCodeSection/RefCodeSection.tsx`) | BRIEF  | Row 2     |
| 5   | QR and copy                      | reuse                           | `src/shared/components/QrCode`; copy pattern in audience `ContactDetails.tsx:92-102`                                                                        | —      | reuse     |
| 6   | Zone the broadcast clock is read | Appearance's                    | the device's: `localDateTime`, `scheduledAt` (`B/shared/broadcast-editor-model.ts`); shown in Appearance's (`use-summary-format.ts`)                        | BRIEF  | Row 3     |
| 7   | Zone helpers                     | reuse                           | `appToday`, `appClockTime`, `appInstant` (`src/shared/api/app/app-time.ts`); `appInstant` is an hour off around a clock change                              | —      | Row 3     |
| 8   | "Today" in the date-time picker  | the device's day                | `DateTimePicker` passes no `today`; `DatePicker` falls back to India's (`src/shared/components/Picker/`)                                                    | BRIEF  | Row 4     |
| 9   | Zone the builder's dates mean    | unchanged (device)              | `toLocalInput` / `fromLocalInput` (`E/edit.mapping.ts`)                                                                                                     | —      | no change |

Rebuild-forcing facts (popup shape, mobile behaviour, step sequence, table↔card): unchanged on every touched screen — no RED question.

## 2. Locked decisions

1. fix · full · website only · `fix/link-hello-and-local-dates` · Baseline none · brief — [D1](plans/decisions.md), sides [D2](plans/decisions.md).
2. Commit per green row naming the bug; push once after the freeze; the owner's prompt is the approval — [D3](plans/decisions.md).
3. One rule for "this start has a hello", used by the seed, the rail and the save — [D4](plans/decisions.md).
4. Hidden hellos already stored go off at the next save in the builder — [D5](plans/decisions.md).
5. The link step shows the server's link, Copy and a QR only for the saved name — [D6](plans/decisions.md).
6. Viewers copy from the selectable link — [D7](plans/decisions.md).
7. Broadcast dates are read and shown in the Appearance zone, a required argument — [D8](plans/decisions.md).
8. `appInstant` is corrected around clock changes — [D9](plans/decisions.md).
9. The date-and-time picker's Today is the device's day — [D10](plans/decisions.md).
10. New sentences are English in the other locales, as that section already is — [D11](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token change.
- **Shell:** n/a — unchanged.
- **Stores:** none new; `useLocaleStore.timeZone` is read.
- **Icons:** `Copy`, already in the barrel.

## 4. Route / island map

n/a — no new route or screen. Touched:

- `A/shared/trigger-catalog.ts`, `A/shared/start-catalog.ts`, `E/edit.rail.ts`, `E/edit.mapping.ts`, `E/EDIT.OVERVIEW.md` (bug 35).
- `E/edit.contracts.ts`, `E/edit.mapping.ts`, `E/edit.constants.ts`, `E/components/RefCodeSection/`, `E/components/BuilderSections/`, `E/components/BuilderSheet/`, `src/locales/*/automationBuilder.json` (bug 40).
- `src/lib/i18n/intl-config.ts`, `src/shared/api/app/app-time.ts`, `B/shared/broadcast-editor-model.ts`, `B/shared/components/BroadcastEditor/`, `B/shared/hooks/useBroadcastEditor/`, `B/$broadcastId/edit/EditPage.tsx` (bug 2).
- `src/shared/components/Picker/DateTimePicker/` (bug 25).

## 5. State management map

| Screen           | Server state                         | Client state                    | URL state | Form state                                     |
| ---------------- | ------------------------------------ | ------------------------------- | --------- | ---------------------------------------------- |
| Builder          | automation detail, now with its link | none                            | unchanged | RHF values; `helloOn` unchanged, gated on save |
| Broadcast editor | unchanged                            | reads `useLocaleStore.timeZone` | unchanged | `date` / `time` mean the Appearance zone       |
| Date-time picker | none                                 | none                            | none      | value string unchanged                         |

## 6. Per-screen build notes

- **Bug 35 (row 1).** `HELLO_TRIGGERS` = the comment starts and `dm_keyword`, in `trigger-catalog.ts`. `scratchSeed` and `railSteps` read it; `NO_HELLO` goes. `toWriteBody` stores the hello on only when the switch is on **and** the start has a hello; its text and buttons are kept, so switching back loses nothing. Skill: fe-kickoff-iteration + fe-test-generation.
- **Bug 40 (row 2).** `link_url` is parsed into `AutomationDetail.linkUrl`. `RefCodeSection` takes the saved name and link: same name and a link → the link in full (selectable, wrapping, left-to-right), a ghost Copy button with a toast, and `QrCode` in the same frame Settings › Security uses; empty or unsaved name → "Name it, then save to get your link and QR code."; saved without a link → nothing. Skill: fe-kickoff-iteration + fe-i18n-constants + fe-e2e-testids + fe-test-generation.
- **Bug 2 (row 3).** `viewerTimeZone(preference)` beside `resolvedTimeZone`. `localDateTime`, `valuesOf`, `scheduledAt`, `sendPlanOf`, `editorErrors` and the summary's `whenLine` take the zone as a required argument and use the app-time helpers. Skill: fe-kickoff-iteration + fe-locale-formatting + fe-test-generation.
- **Bug 25 (row 4).** `DateTimePicker` passes the device's day as `today`. Skill: fe-kickoff-iteration + fe-test-generation.
- Timings: none new (no motion added).

## 7. Deviations

- None from the brief. Project rules applied: every word a key in every locale; semantic tokens only; named radius steps; RTL by logical classes.
- Baseline Standing deviations touched: n/a — Baseline none.

## 8. Verification

`brief` → the BRIEF acceptance criteria: each by colocated Vitest tests; all four bugs also shown in the running app (magnozy-be on :3000, demo data) with the same steps as the before capture, at 375 px and 1440 px. Static gates: `pnpm validate:tokens && pnpm validate:theme-axis && pnpm validate:structure && pnpm validate:testids && pnpm type-check && pnpm lint`; the tests `pnpm test:select --run` picks. Close: `AS-BUILT.md` summary with the Standing deviations, `pnpm iteration:status <iteration> done`, `frozen` in the last commit.

## 9. The route — ordered ledger

| #   | Work item                                                                                             | Kind       | Depends on | Skill/driver                                                                   | Acceptance                                            | Assignee | Status |
| --- | ----------------------------------------------------------------------------------------------------- | ---------- | ---------- | ------------------------------------------------------------------------------ | ----------------------------------------------------- | -------- | ------ |
| 1   | Bug 35 — one hello rule for the seed, the rail and the save + tests                                   | structural | —          | fe-kickoff-iteration · fe-test-generation                                      | BRIEF AC bug 35 (1–3)                                 | Claude   | done   |
| 2   | Bug 40 — the link step shows the saved link, Copy and QR; "save to get" before that + keys + tests    | structural | —          | fe-kickoff-iteration · fe-i18n-constants · fe-e2e-testids · fe-test-generation | BRIEF AC bug 40 (4–5)                                 | Claude   | done   |
| 3   | Bug 2 — the broadcast editor reads, checks and shows its date and time in the Appearance zone + tests | structural | —          | fe-kickoff-iteration · fe-locale-formatting · fe-test-generation               | BRIEF AC bug 2 (6–7)                                  | Claude   | done   |
| 4   | Bug 25 — the date-and-time picker's Today is the device's day + tests                                 | structural | —          | fe-kickoff-iteration · fe-test-generation                                      | BRIEF AC bug 25 (8)                                   | Claude   | todo   |
| 5   | Static gates, selected tests, acceptance at 375 px and 1440 px, AS-BUILT summary, done                | verify     | 1–4        | fe-kickoff-iteration                                                           | BRIEF AC 9; all gates green; before/after screenshots | Claude   | todo   |
