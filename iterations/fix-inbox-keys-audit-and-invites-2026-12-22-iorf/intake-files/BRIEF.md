# Brief — Bugs 11, 12, 13, 14, 34, 35 (website side): the chat keeps your place, sends replies in order, hides Retry from Viewers and shows whole captions on a phone; API keys show when they are turned off; a new role shows up without a reload

Source: the "Magnozy QA · Round 3 · New Bugs on Latest Code (22 Dec 2026)" page (https://claude.ai/artifact/LMdKDznpbMUZNWhQjJL7fq), a test run against the latest code. This brief covers the website side: bug 11 (CHAT-11), bug 13 (CHAT-13), bug 14 (CHAT-14), bug 12 (CHAT-12, website part), bug 34 (ROLES-1, website part) and bug 35 (ROLES-2). The server side is magnozy-be's sibling iteration of the same name (bugs 12, 34, 36, 38). Every bug was checked against `main` (`5cf099f`) before planning and reproduced in the running website: all six are still present.

## What changes

1. **The chat keeps your place (bug 11).** A chat opens at the newest message and goes there again after your own reply. When the customer writes while you are at the bottom, it follows. When you have scrolled up, it stays where you are and shows a small button with the number of new messages and a down arrow; pressing it goes to the newest message.
2. **No Retry for a Viewer (bug 13).** Someone who cannot reply sees "Not sent" without the Retry button.
3. **The whole caption on a phone (bug 14).** On a touch screen, tapping a shared post opens the same larger preview a computer shows on hover, with the whole caption.
4. **Replies go one after the other (bug 12).** The replies you send in one chat — text, files and retries — wait for the one before. They show at once, in the order you typed them, and the order is the same after a reload.
5. **A turned-off API key looks turned off (bug 34).** Its row has a grey "Turned off" tag and "Turn on" in place of "Rotate". "Turn on" runs the server's normal check of your own rights.
6. **A new role shows up without a reload (bug 35).** When the page's own "who am I?" read brings other rights, the menus, buttons and pages follow, within about a minute, without a reload.

## Why

Each was seen in the running website: reading the top of a chat jumped to the bottom when the customer wrote; a Viewer pressed Retry and got a permission error; a phone could not show more than two lines of a caption; two quick replies swapped places after a reload; a turned-off key looked like a working one; and a Viewer made Admin kept the Viewer's menu.

## Affected screens, entities and routes

- Screens: the team inbox chat, Settings › API keys, and every screen whose menu, button or page depends on the member's rights.
- Entities: none new.
- Routes: none new. `PATCH /tenancy/organization/api-keys/{api_key_id}` is used for the first time by the website.

## Rules

- Reuse before create: the shared toasts, tags, dialogs, step-up and permission hooks; the hover preview's own content for the phone preview; the existing follower of a lost right for a changed role.
- All copy through i18next in every website language, with plural forms; semantic tokens, logical CSS, named radius steps; no digits in names.
- The server decides what a person may do; the website only stops offering what would be refused.
- Bug 13 starts after bug 11, bug 14 after bug 13, bug 12 after bug 14 (all share the chat), bug 35 after bug 34.

## Acceptance criteria

- [ ] Scrolled up, a new customer message leaves the place and the draft as they are and shows "1 new message"; two show "2 new messages"; pressing the button goes to the newest one and the button goes away (bug 11).
- [ ] At the bottom, after opening and after your own reply, the chat shows the newest message; loading older messages does not move the place or show the button (bug 11).
- [ ] A Viewer sees "Not sent" and no Retry; Owner, Admin and Editor still have Retry (bug 13).
- [ ] On a phone, a tap on a shared post opens a preview with the whole caption, which closes with a tap, Escape or back; on a computer the hover preview is unchanged (bug 14).
- [ ] Two replies sent quickly while the first is slow show in the typed order at once, reach the server one after the other, and keep that order after a reload; a refused first reply does not lose either text (bug 12).
- [ ] A turned-off key shows "Turned off" and "Turn on", never "Rotate"; turning it on brings Rotate back; a person who may not manage keys sees the tag and no button (bug 34).
- [ ] A Viewer made Admin sees Members, Roles, API keys and Audit log within about a minute without a reload; an Admin made Viewer loses them; an unchanged role changes nothing on the page (bug 35).

## Out of scope

- The server parts: magnozy-be's iteration.
- A turn-off button for API keys on the website (it exists only in the API today).
- Every other bug of the run.
