# Steps 1–3 review — fix-lane-three-and-five-edge-cases-2026-12-17-oqfe

MODE initial (Baseline `none`) · Intake mode brief · gate ✓ (hash `50b7001ea724`) · 2026-12-17.
Evidence notation: `FE:` = this repo at `claude/affectionate-cori-hbxeie` (= `main` `0d2ce09`), `I` = `src/pages/organization/$organizationSlug/inbox`, `A` = `src/pages/organization/$organizationSlug/automations`, `BE:` = magnozy-be's sibling plan (`plans/routes-final.md`, final).

## Step 1 — Coverage matrix

| File                                      | Read fully? | Kind                                                       | Owns                                                  | In plan at |
| ----------------------------------------- | ----------- | ---------------------------------------------------------- | ----------------------------------------------------- | ---------- |
| `intake-files/BRIEF.md`                   | yes         | the change list (4 items, rules, acceptance, out of scope) | everything in this iteration                          | rows 1–4   |
| BE: `plans/routes-final.md` § 2, § 3, § 5 | yes         | the contract                                               | 400 / 404 codes, reply limit and messages, pause text | rows 1–3   |
| The bug page (#5, #48, #54, #55 notes)    | yes         | where each bug was seen and the fix hint                   | file pointers below                                   | rows 1–3   |

## Step 2 — Delta and today's code

| Bug | Today (evidence)                                                                                                                                                                                                                                                                                                               | Change                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #5  | FE: `src/shared/api/mfa-api.ts:40-58` (`confirmMfaEnrollment`, `disableMfa`), `src/shared/hooks/useMfa/useMfa.ts:36-56`, `src/shared/components/SettingsModal/account/ChangeEmailDialog/ChangeEmailDialog.tsx:79-90`; the server's 401 reaches `src/core/http/fetch-client.ts:556-589` → refresh, replay, then `forceLogout()` | with BE R5's 400 / 404 the request never reaches the 401 path; the code box shows "That code didn't match", a gone method refreshes the status; no retry of a 4xx |
| #48 | FE: `src/locales/en/automations.json:133` `toast.pausedKeep` "Paused. Follow-ups already on the way still go out." (used by `A/shared/hooks/useAutomationStatusActions/useAutomationStatusActions.ts:146`)                                                                                                                     | text: waiting messages wait until it is on again (every locale; any pause-dialog copy that promises the same)                                                     |
| #54 | FE: `src/shared/components/ui/textarea.tsx:22` (`field-sizing-content`), `I/$conversationId/components/Composer/Composer.tsx:325-336`, `I/InboxLayout.tsx:74` (`md:grid-cols-[minmax(0,22.5rem)_1fr]`)                                                                                                                         | wrap anywhere, `min-w-0`, chat column `minmax(0,1fr)`                                                                                                             |
| #55 | FE: `I/shared/inbox-contracts.ts:125-129` (`REPLY_MAX_CHARACTERS = 1000`, `z.string().trim().min(1).max(1000)` — characters), `Composer.tsx:328` `maxLength`                                                                                                                                                                   | count UTF-8 bytes against 1,000; room left near the limit; Send held back over it                                                                                 |

## Step 3 — Findings

- No screen is added; no route, store or shared component is added. Every change improves an existing unit in place (BRIEF › Rules).
- `fe-design-ditto` does not apply (no prototype); verification is the BRIEF acceptance criteria, browser-checked at 375 and 1280/1440 px for rows 3.
- The empty-reply copy already exists (`INBOX_KEYS.toast.empty`); the counter reuses it for invisible-only text (D9).
