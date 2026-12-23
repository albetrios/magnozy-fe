# Brief — Round 3 bugs 24–27, 29–33 (website): sign-up works the first time, and the automations page tells the truth

Source: the "Magnozy QA · Round 3 · New Bugs on Latest Code (22 Dec 2026)" page (https://claude.ai/artifact/LMdKDznpbMUZNWhQjJL7fq). This brief covers #26 (BOARD-1), #27 (BOARD-2), #30 (BOARD-10), #31 (BOARD-3), #32 (BOARD-8), #33 (BOARD-9) and the website parts of #25 (BOARD-7) and #29 (BOARD-6). #24 (BOARD-4) is checked against the latest `main`. The server side is magnozy-be's sibling iteration of the same name, which owns contract C1.

## What changes

1. **The first "Continue to Instagram" works (#27).** The connect starts only after the new workspace is really switched on.
2. **The workspace name chosen in sign-up is saved (#30).** What the card shows at Continue is the team's name, renamed or not.
3. **The automations search keeps spaces (#26).** The box holds exactly what is typed.
4. **A stopped automation is Stopped everywhere (#25, #32).** One stopped by refused texts shows the Stopped pill, a plain reason and "Edit message", in the list, the problems strip and the editor. The top line counts only automations that answer, and says when some are stopped.
5. **The editor says why (#29).** The Problems card shows the reasons from the problem's facts and the next step, never "Open it to see why" on the page that was opened.
6. **"Getting started" comes back from Help (#31), per account (#33).** The You menu offers "Show Getting started" while the card is hidden for the account in use; each account keeps its own choice.

## Why

Every new user meets an error that blames Instagram, and loses the name they typed. An owner with a stopped automation is told it answers, is sent to a page that repeats the question, cannot search a two-word name, and is promised a card in Help that is not there.

## Affected screens, entities and routes

- Screens: onboarding (connect, workspace), the automations list (top line, search, rows, problems strip, getting started), the builder's Problems card, the You menu.
- Entities: automation, health problem, organization. Routes: none added or changed.

## Rules

- Reuse: the one workspace switch, the rename the settings use, the search-box pattern of the other lists, the status rule of the list, the problems strip's look and fix, the shared stores.
- Every string is an i18n key in all eleven languages; semantic tokens; logical classes.

## Acceptance criteria

- [ ] AC1: a new user's first "Continue to Instagram" switches the workspace once and then starts the connect (#27).
- [ ] AC2: connect first, rename, Continue: the team carries the typed name; with no rename it carries the name the card shows (#30).
- [ ] AC3: typing "board numbers" key by key keeps the space and finds the row; "Show all" empties the box; Back restores it (#26).
- [ ] AC4: a refused-text stop shows Stopped, why, and "Edit message" in the row, the strip and the editor; the status filter agrees (#25).
- [ ] AC5: with one stopped automation the top line does not call it answering (#32).
- [ ] AC6: the editor's Problems card names the reasons and the next step for each kind of refusal, and for nothing sent yet (#29).
- [ ] AC7: hide the card, open the You menu, "Show Getting started": it is back with its progress; hidden on one account, it shows on the other, across a switch and a reload (#31, #33).
- [ ] AC8: the first automation of sign-up never goes live promising a button it lacks (#24, already on `main`).

## Out of scope

- The server parts — magnozy-be's iteration. Every other bug on the page.
- A help centre; a count of people who could not get a message on the list row.
