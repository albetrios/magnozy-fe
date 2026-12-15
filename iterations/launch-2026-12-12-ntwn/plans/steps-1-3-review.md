# Steps 1–3 review — launch-2026-12-12-ntwn

MODE initial (Baseline `none`) · Intake mode full · gate ✓ (41 files, hash `3a9da73aadfa`) · 2026-12-12.
Evidence notation: `H:<line>` = `intake-files/index.html`, `css <n>` = the n-th style block rule cited by the reader,
`md:<file>:<line>`, `SR:` = `schema-routes.md`, `BE:` = magnozy-be (`albetrios/magnozy-be`, read at HEAD), `FE:` = this repo.
The full evidence (≈1,000 table rows) is in [`reading/`](reading/): A foundation · B auth + system · C product · D settings.

## Step 1 — Coverage matrix (summary)

| File(s)                                                | Read fully?                         | Kind                                                                               | Owns                                                                                                                                                             | Reader                | In plan at |
| ------------------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ---------- |
| PRD.md                                                 | yes                                 | product rules                                                                      | plans, roles, permission matrix, nav, gates                                                                                                                      | A                     | §2, §3, §6 |
| _index.md                                              | yes                                 | screen index                                                                       | 34 slugs → routes (no extras; brief's "37" was wrong)                                                                                                            | A                     | §4         |
| preset.md                                              | yes                                 | theme                                                                              | `magnozy-aubergine-pastel`, fonts, radius, motion                                                                                                                | A                     | §3 Theme   |
| shell.md                                               | yes                                 | layout                                                                             | top bar, dock, identity/You menus                                                                                                                                | A                     | §3 Shell   |
| schema-routes.md                                       | yes                                 | contract                                                                           | entities, routes, enums                                                                                                                                          | A (+B/C/D per screen) | §4, §5     |
| support.js                                             | yes                                 | **generated runtime engine** ("GENERATED from dc-runtime", support.js:1) — ignored | —                                                                                                                                                                | A                     | §7         |
| index.html (H:1–4646 CSS + markup; H:4647+ app script) | read by grep + context, all screens | prototype                                                                          | behaviour, timings, breakpoints                                                                                                                                  | A–D                   | §6         |
| 11 auth/system mds                                     | yes                                 | screen                                                                             | sign-in, two-factor, sign-in-error, workspace-invitation, workspaces, onboarding, app-loading, page-not-found, no-access, something-went-wrong, workspace-paused | B                     | §6         |
| 10 product mds                                         | yes                                 | screen                                                                             | automations, new-automation, automation-builder, connect-instagram, inbox, audience, contact-detail, broadcasts, broadcast-editor, broadcast-report              | C                     | §6         |
| 13 settings mds                                        | yes                                 | screen                                                                             | settings-profile … settings-connected-accounts                                                                                                                   | D                     | §6         |

Data-dc-script globals **to honour**: Esc layer order, focus manager, toast 2200 ms (7000 ms with Undo), dock compacts on scroll,
current Instagram account remembered per device. `LS_KEY "magnozy_state_v4c"` state = prototype-only (server state goes to TanStack Query).

## Step 2 — Delta

`n/a — initial` (launch, from scratch). The plan reads against the **current code**: every product screen is a new island
(`FE:src/pages/organization/$organizationSlug/` has only `dashboard`, `suspended`); auth/settings exist and are **replaced, not duplicated**.

## Step 3 — Reconciliation (headline rows; full tables in `reading/`)

| #   | Fact                       | md says                                                   | Prototype says                                                                              | Winner             | Action                                                                                                  |
| --- | -------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------- |
| R1  | Theme tokens               | preset.md                                                 | H:254–255                                                                                   | match (3 dp OKLCH) | new preset **replaces** `magnozy-zinc-pastel` (single-look repo)                                        |
| R2  | Radius scale               | 14/18 (preset.md)                                         | 12/20/24 (H:1111, H:1051)                                                                   | prototype          | map to radius axis steps                                                                                |
| R3  | Fonts                      | Bricolage Grotesque / Hanken Grotesk / DM Mono via Google | —                                                                                           | project rule       | self-host via fontsource (CSP `font-src 'self'`); replaces Inter/JetBrains Mono — dep + lockfile commit |
| R4  | Contrast                   | md states ratios                                          | computed in code                                                                            | recompute          | AA fails: light `faint` 4.12, `line` border 1.30/1.48, paused dot 1.68                                  |
| R5  | Phone top bar              | card, sub-line hidden (shell.md:138)                      | full-bleed frosted 56px, sub-line shown (H:1685–1694)                                       | prototype          | build prototype                                                                                         |
| R6  | Dock                       | trailing New, labels hidden ≤560                          | raised centre "+", labels always (H:1199–1213)                                              | prototype          | ≤560 rules = dead CSS                                                                                   |
| R7  | Breakpoints                | desktop ≥900 (shell.md:133)                               | nav ≥768 (H:877), grid ≥900 (H:884)                                                         | prototype          | 768–899 = tablet flex                                                                                   |
| R8  | New-automation picker      | centred dialog                                            | bottom sheet 900px r28 (css 746–750)                                                        | prototype          | sheet                                                                                                   |
| R9  | Builder / broadcast editor | —                                                         | bottom sheet max 1040                                                                       | prototype          | sheet, URL-driven                                                                                       |
| R10 | Contact detail             | drawer                                                    | right drawer 260 ms desktop; 76↔100dvh sheet mobile                                         | prototype          | both                                                                                                    |
| R11 | Broadcast report           | 220 ms pop dialog                                         | bottom sheet 340 ms slide-up                                                                | prototype          | sheet                                                                                                   |
| R12 | Connect                    | full screen ≤767                                          | full screen ≤640 (sheet above)                                                              | prototype          | ≤640                                                                                                    |
| R13 | Settings frame             | 7 mds sheet / 6 mds 1080 dialog                           | sheet wins via `!important` (H:1131–1139); ≤767 full-screen list→page push 320 / pop 300 ms | prototype          | replace `RecordDrawer` frame, keep `#settings/*` hash grammar                                           |
| R14 | Dry-run timing             | ≈900 ms                                                   | 2100/2300/1900 ms per step                                                                  | prototype          | prototype ms                                                                                            |
| R15 | Resend cooldown            | 30 s                                                      | 30 s; FE hard-codes 120 s                                                                   | **backend**        | server `resend_after_seconds` (60 s)                                                                    |
| R16 | 2FA trust-device default   | off                                                       | on (H:5389)                                                                                 | prototype          | on                                                                                                      |
| R17 | Legal dialog → sheet       | ≤767                                                      | ≤640 (H:108)                                                                                | prototype          | ≤640, add "Done" footer                                                                                 |
| R18 | Status pages               | inside shell (SR:18)                                      | full-bleed overlay (H:8070–8111)                                                            | **RED Q4**         | ask                                                                                                     |
| R19 | Prototype bug              | —                                                         | status pages titled "Profile" (H:8112 vs 7880)                                              | md                 | build to md                                                                                             |

Timings matched to source (ms): toast 2200 · undo toast 7000 · toggle lock 10000 · row stagger 40 · long-press 480 · hover sync 130 ·
scroll-spy lock 800 · swipe open 168px / snap 84px / 220 · drawer 260 · sheet 340 · settings push 320 / pop 300 · carousel 4000/450/400 ·
auto-continue 1500 · coach start 1400/700 · confetti ≈2000. **Demo-only** (replaced by real request states): fake OAuth 1000/600,
launch 1400/3200, send 1400, skeleton 2400, 800/900/1200/2600.

Dead CSS (never ported): `[data-fw-topname]`, `[data-fw-orgchev]`, dock ≤560 rules, notice meter (H:2961), automation group headers + type line,
flowcard rules, cdpanel (css 204), report (css 147/149), settings ≤899 chip nav, inline centred settings frame, `stitem="channel"/"connect"`.

## Contract gaps vs magnozy-be (→ fixtures-first `REPLACE_WITH_API`, or a sibling BE request)

| Missing endpoint                                                                                                                                                                                                                                                                        | Shape mismatch                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| createTag · duplicateBroadcast · broadcast recipients list · retryPayment · setAdsAccess · listSuggestions · getChallenge · bulk-delete restore · inbox mark-unread · new-follower trigger · DMs-sent-this-month · connected-account hand-over/quiet-hours · revoke-all trusted devices | invitation needs id + token and lacks org slug · notification prefs = kind × channel (8 UI switches) · onboarding goals 4 (UI) vs 3 (`USER_GOALS`) · profile name split first/last, title ≤150 vs 60 · theme bool vs enum · broadcast "Sent" = `done`, extra `waiting_for_chats` · problem kinds/severities · Studio INR ₹6,499 (design) vs ₹6,799 (BE seed) · contact delete has no undo |

## Findings outside the drop

- `fe-iteration-planning` Step 5.3's "four registration points" are stale: the repo ships one look (`THEME_ID 'magnozy-zinc-pastel'`). The plan replaces that look rather than adding a preset.
- Route renames (`/mfa`, `/accept-invite`, `/organization`, `suspended`, `/unauthorized`) need redirects; the invite email link is built by magnozy-be.

## Questions for Step 4

**RED (rebuild-forcing; prototype silent or self-contradicting):**
Q1 ⌘K home · Q2 notification-feed home · Q3 You menu on phones (popover vs sheet) · Q4 status pages in shell vs full-bleed ·
Q5 Workspaces table vs card (no markup) · Q6 builder desktop Go live placement + confirm · Q7 Connect sheet vs full page ·
Q8 builder for Viewers (read-only vs forbidden) · Q9 2FA enable sequence (authenticator setup step missing).

**SCOPE:** S1 adopt design URLs + redirects · S2 onboarding goals contract · S3 passkey button hidden this iteration · S4 no URL for
`/loading`, `/error` · S5 new-follower trigger hide vs keep · S6 keep webhooks under API keys · S7 drop custom roles ·
S8 keep locale prefs under Appearance · S9 Studio INR price.

**AMBER:** ≈45 safe defaults across readers (A: Q5–Q14 · B: A-1…A-15 · C: 9 · D: Q-A1…Q-A18) — logged to `decisions.md` at Step 4, each with a ledger row.
