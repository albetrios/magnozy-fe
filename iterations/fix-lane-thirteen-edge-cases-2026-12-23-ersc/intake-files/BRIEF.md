# Brief — Lane 13 of the Round 4 bug run (website side): the Automations list and Go live tell the truth

Source: the "Magnozy QA · Round 4" page (https://claude.ai/artifact/Qc9CLzVE4BFRZ56DNbF5G1, 22 Dec 2026), a test run against magnozy-fe `5cf099f8`. This session's list: bugs 2, 3, 6, 7, 9, 13, 14, 15. This brief covers the website side: #6 (AU-L2), #7 (AU-S1), #13 (AU-L3), #15 (AU-T1) and the website part of #14 (AU-S3). The server side is magnozy-be's sibling iteration of the same name (#3, #9, the server part of #14, the answering count for #6; it owns the contract). Checked against `main` (`57580ae`) before planning: all five are still there.

## What changes

1. **A follow step nobody used yet shows 0 (#14).** A row whose automation asks for a follow shows `0` followers until somebody follows, and a screen reader says "0 followers gained". "—" and "no follow step" stay for an automation without a follow step.
2. **An automation outside its dates does not say Live (#6).** After its end date the row says the dates are over; before its start date it says they have not started. Neither is counted as answering, in the page's top line or in the top bar.
3. **A paused account is said where the numbers are (#7).** While the account is paused, the Automations page's top line says so ("@name is paused. No automation answers until you resume it.") with a way to resume, a live row says the account is paused, and the top bar says paused with a Resume link.
4. **A switched-on step the plan lacks stops "Ready" (#13).** The builder's footer names the locked step and its plan, and Go live waits for it as for any missing item. The recipe tile that switches on a paid step says which plan it needs when the plan lacks it.
5. **Server warnings are shown after Go live and after Save (#15).** Every warning the server sends (a keyword another live automation uses, a private account, a changed link) is shown, in the server's words, beside the success message.

## Why

Each was seen live at least twice: the list says "Live" and "answering for you" while nobody gets an answer; the editor says "Ready" and Go live is then refused; an older automation silently stops answering a word; and "—" means two different things.

## Affected screens, entities and routes

- Screens: Automations list (hero, rows), the app shell's top bar, the automation builder (footer, Go live, save), the start picker (recipe tile).
- Entities: automation list row and totals, channel account (its pause), automation warnings, plan locks.
- Routes: no website route is added, removed or renamed. Reads `summary.has_follow_step` and `meta.totals.answering_count` (new, magnozy-be), `window_state`, `meta.warnings` and the account's `is_paused` (already sent).

## Rules

- Reuse before create: `displayStatusOf`, `heroNumbers`, `goLiveIssues`, `usePlanLocks`, `useChannelAccounts`, `notify`, the pause words and tone Broadcasts uses. One rule for "is it really answering", used by the row, the top line and the top bar.
- Both new server fields are optional on the wire until that release is live everywhere; absent, the page says what it said before.
- Copy: English first, then a real translation in every other locale.
- Never fix a server bug here.

## Acceptance criteria

- [ ] Follow step on and nobody followed yet: the column shows 0 and a screen reader says "0 followers gained"; without a follow step, "—" and "no follow step"; "+N" when people followed (#14).
- [ ] After the end date the row says the dates are over, not Live; before the start date it says they have not started; in both cases neither the top line nor the top bar counts it (#6).
- [ ] Inside its dates, and with no dates, an automation still shows Live; Paused and Stopped still show as before (#6).
- [ ] Account paused: the page says it is paused and nothing is sent, the rows do not say Live, and the top bar says the same with a Resume link; after Resume the page says "answering for you" again (#7).
- [ ] Free plan with the email recipe: the editor never says "Ready" while a paid step is on; the footer names the step and how to fix it, and Go live waits; the recipe tile names the plan it needs (#13).
- [ ] On a plan that has the step, the same recipe still goes live at once; a locked step that is on can still be turned off (#13).
- [ ] Go live with a word another live automation uses shows a warning naming that automation and the word; the same after "Save changes"; every other server warning shows too; with no warning, only the success message shows (#15).

## Out of scope

- The server parts of the lane: #2 (already fixed on `main`), #3, #9 and the server parts of #14 and #6.
- Bug 4 (AU-T4): on the page's Lane 13, not on this session's list.
- Lane 14 (bugs 1, 5, 8, 10, 11, 12) and the page's older optional bugs.
