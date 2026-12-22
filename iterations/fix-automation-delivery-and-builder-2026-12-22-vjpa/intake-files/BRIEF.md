# Brief — Round 3 bugs 16, 17, 18, 19, 20, 37 (website): the automation builder saves, goes live and says only what is true

Source: the "Magnozy QA · Round 3 · New Bugs on Latest Code (22 Dec 2026)" page (https://claude.ai/artifact/LMdKDznpbMUZNWhQjJL7fq). This brief covers the website part of #17 (CMT-3) and #20 (CMT-5), #37 (REGR-1), #16 (CMT-2), #18 (CMT-6), #19 (CMT-4). The server side is magnozy-be's sibling iteration of the same name, which owns contract C1 (which target ids a scope keeps).

## What changes

1. **The builder saves only the target its scope uses (#17).** "Any post", "Next post" and "Date range" no longer carry a post picked earlier; dates go only with a date range. The pick stays on screen until the save, so changing back loses nothing.
2. **A pasted post or story ID is cleaned and checked (#20).** Spaces around it are dropped. Anything that is not a number ID, such as a link, says what to do under the box and is not sent.
3. **Change leaves no hidden comment option on (#37).** "Reply under their comment" and "Hide their comment" are saved on only for a start that shows them. A draft saved earlier with a hidden one goes live after the builder corrects it.
4. **A message that promises a button has one (#16).** The starter message "… Tap the button below to open it." cannot go live without a link button: the page says "Add your link to message 1" and opens the link box. The list's Go live says the same.
5. **Commas separate trigger words (#18).** "price, cost, rate" and Enter makes three words.
6. **The words' help line is true (#19).** It no longer promises words that mean the same.

## Why

The owner gets "One of the values is not allowed.", "Invalid values for fields in request" or "This way to start cannot use this option." with nothing on the page to fix; customers get a message about a button that is not there; and words the page says it catches never start the automation.

## Affected screens, entities and routes

- Screens: the automation builder (where, story, words, messages, footer), the automations list's Go live confirm.
- Entities: automation. Routes: none added or changed.

## Rules

- Reuse: the write-body mapping, the go-live issue list, the rail that says which steps a start shows, the link dialog, the field error line.
- Every string is an i18n key in all eleven languages; semantic tokens; logical classes.

## Acceptance criteria

- [ ] AC1: One post → pick → Any post / Next post / Date range → Go live works, for a new draft and for Save on a live one (#17).
- [ ] AC2: an ID with spaces saves as the bare ID; a pasted link shows a message under the box, in the footer, and is not sent; the same for a story ID (#20).
- [ ] AC3: comment start with "Reply under their comment" and "Hide" on → Change to a DM keyword → Save → Go live works; changing back before saving keeps the switches; a draft stored earlier with them on goes live from the builder (#37).
- [ ] AC4: a recipe with its starter message and no link does not go live from the builder or the list and says "Add your link to message 1"; with a link it goes live; a rewritten message without a button promise goes live without a link (#16).
- [ ] AC5: "price, cost, rate" + Enter makes three words, each matching in Try it; repeats, empty parts, the limit and other languages' commas behave; reply lines and questions keep their commas (#18).
- [ ] AC6: the help line under the words says only what happens, in every language (#19).

## Out of scope

- The server parts — magnozy-be's iteration. Every other bug on the page.
- Finding a post from a pasted link; catching synonyms.
