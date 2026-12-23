# Brief — Lane 14 of the Round 4 bug run (website side): "Save link" saves only the link, a preview that shows the reply as it is sent, and "first interaction today" by the team's day

Source: the "Magnozy QA · Round 4" page (https://claude.ai/artifact/Qc9CLzVE4BFRZ56DNbF5G1), a test run against the latest code of 22 Dec 2026. Lane 14 takes bugs 1, 5, 8, 10, 11 and 12 of that page. This brief covers the website side: #1 (AU-F1), #5 (AU-F2), #11 (AU-F3) and the website part of #8 (AU-S2). The server side is magnozy-be's sibling iteration of the same name (#12, #10 and the server part of #8). Every bug was checked against `main` (`57580ae`) before planning: #5, #11 and the website part of #8 are still present; #1 was already fixed by magnozy-fe pull request 97 (Round 3 bug 16) and is only proved here.

## What changes

1. **Typed message text stays (#1) — already on `main`.** Adding a link, removing a link or changing "When it goes out" keeps the text typed in the box. No code change: the existing tests and a live check prove every "done when" line.
2. **"Save link" saves only the link (#5).** Pressing "Save link" (or Enter in its fields) puts the button in the editor and nothing else: the automation is not saved, no "Changes saved" or "Draft saved" shows, and Close asks before the change is lost.
3. **The preview shows the public reply as it is sent (#11).** "@name" stands before the reply only when "@mention the commenter" is on. `{name}` in the reply, the message texts and the buttons shows a sample name, cut to a button's 20 characters, as the server fills it (#12).
4. **"First interaction · today" follows the team's day (#8, website part).** The rule goes to the server as the same day window a saved segment stores, instead of a time worked out in the browser from the last 24 hours.

## Why

A small "Save link" put unsaved changes live in front of customers; the preview promised a mention the real reply does not have; and the "today" rule used the browser's last 24 hours, not the team's day.

## Affected screens, entities and routes

- Screens: the automation builder (its link dialog and phone preview), Audience (the filter's "First interaction" rule).
- Entities: none.
- Routes: none added or changed. `GET /app/contacts` gets the rule in `conditions` instead of `first_seen_from`; the bulk, delete and export calls take the same filter.

## Rules

- Reuse before create: the segment's own condition for "First interaction", the one name token.
- "Save changes" and "Save draft" still save everything; the https check of a link still works; Close still asks before unsaved changes are lost.
- With "@mention" on, the preview and the real reply both show the mention. The preview still shows the first reply line.
- Text through i18n keys in every locale; no layout change.
- Never fix a server bug here.

## Acceptance criteria

- [ ] After typing new text, adding a link, removing a link, or changing "When it goes out" keeps the new text, and Save stores it (#1).
- [ ] "Save link" adds the button in the editor and sends no save; the live automation is unchanged; Close asks to discard (#5).
- [ ] "Save changes" then saves the link and every other change (#5).
- [ ] With the mention off the preview's public reply shows no "@name"; with it on it does (#11).
- [ ] `{name}` never shows raw in the preview's reply, messages or buttons (#11).
- [ ] "First interaction" with Today is sent as a 1-day window in `conditions`, with no `first_seen_from` (#8).

## Out of scope

- The server parts of Lane 14: #12, #10 and the server part of #8 — magnozy-be's iteration.
- A warning about `{name}` in the editor: the server fills it everywhere now, so nothing is left to warn about.
- Bugs 2, 3, 4, 6, 7, 9, 13, 14 and 15 of the run (Lane 13).
