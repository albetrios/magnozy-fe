# Brief — Lane 8 of the Round 2 bug run (website side): a bell notice opens its page, the theme follows the account, the catch-all can go live, the first Save opens the draft, the link name says what is wrong, and changing the start clears what it cannot use

Source: the "Magnozy QA · Round 2 · New Bugs on Latest Code (19 Dec 2026)" page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir). This brief covers the website side of Lane 8: #32 (INS-2), #34 (INS-5), #37 (DMAUTO-3), #38 (DMAUTO-4), #42 (DMAUTO-8), #48 (STORY-5) and the website part of #30 (INS-1). The server side is magnozy-be's sibling iteration `fix-lane-eight-edge-cases-2026-12-21-vkzv` (#30 server part, #36, #41, #45, #46, #47), which owns the contract C1 (the notice links).

## What changes

1. **A bell notice opens its page (#32, #30).** Clicking a notice in the bell marks it read, closes the bell and opens the page its link names (the server sends `/organization/<team>/<page>`, contract C1; a settings link such as `#settings/organization/connected-accounts` opens Settings on that panel). A notice stored before the server change, whose link is a bare path (`/health`, `/instagram`, `/billing`, `/contacts`, `/inbox/<id>`, `/automations/<id>`, `/broadcasts/<id>`), opens the same page of the team that is open.
2. **The theme follows the account (#34).** When a signed-in session starts, the website reads the account's saved theme (`is_dark_mode_enabled`) and shows it on this device, unless this device follows the system theme. Picking Light or Dark keeps saving it to the account, so a second device opens in the theme picked on the first.
3. **"No other automation answered" can go live (#37).** The builder sends the catch-all's reply mode with the automation (`once_a_day` for a new one; an automation that already has a mode keeps it), so Go live no longer fails with "Fill this in." and nothing to fill.
4. **The first Save opens the saved draft (#38).** After the first "Save draft" of a new automation the page opens the saved draft with no "Discard changes?" box, and every later Save updates that draft (no "idempotency key was already used" error).
5. **The link-name field says what is wrong (#42).** When the server refuses a link name (for example "summer sale" with a space), the field shows the server's message ("Use 1 to 64 letters, digits, "_", "=" or "-".") under the link name, instead of only "Invalid values for fields in request". Any other field error the server names is shown under its field the same way.
6. **Changing the start clears what it cannot use (#48).** When the builder's "Change" moves an automation to another way to start, the settings the new start does not use are cleared (a specific story or post goes back to "any", the story or post id is dropped, keywords are dropped when the new start has none), so the automation can go live and the list card shows no stale keyword.

## Why

Each was seen on the latest code: every notification button and bell click led nowhere; the theme saved "to your account" never reached a second device; the catch-all could never go live; the first Save told the owner their work was not saved and then every Save failed; a link name with a space gave no reason; and a Story reply changed to a Story mention could never go live.

## Affected screens, entities and routes

- Screens: the notification bell (every team page), Settings › Appearance (theme on sign-in), the automation builder (new and edit: save, link name, Change start, the catch-all).
- Entities: notification (`action_url`), user settings (`is_dark_mode_enabled`), automation (`default_reply_mode`, `ref_code`, the target and keywords).
- Routes: `GET /notify/notifications` (read `action_url`), `GET /users/me/settings` (read `is_dark_mode_enabled`), `POST /app/automations` and `PATCH /app/automations/{automation_id}` (send `default_reply_mode`, the cleared fields; read field errors). No new route.

## Rules

- Reuse before create: the bell's `href` (already mapped in `notification-contracts.ts`), the settings-hash grammar, `user-settings-api.ts`, `useThemeStore`, `mapValidationErrors`, `useBuilderSave`, `useUnsavedChangesGuard`, the start catalog. Improve them in place, never a second one.
- Only a link on this website's own origin is opened from the bell; anything else is not followed.
- New copy through i18n keys in every locale; semantic tokens only; RTL-safe.

## Acceptance criteria

- [ ] Clicking a bell notice marks it read and opens its page: `/organization/<team>/automations/<id>` opens that automation; a `#settings/organization/connected-accounts` link opens Settings on Connected accounts; a stored bare `/health` link opens the open team's Automations page (#32, #30).
- [ ] Dark picked on device 1 → a new browser signed in to the same account opens Dark; a device set to "System" keeps the system theme (#34).
- [ ] A new "No other automation answered" automation saved from the website carries `default_reply_mode: once_a_day` and goes live (#37).
- [ ] The first "Save draft" of a new automation opens the saved draft with no "Discard changes?" box; a second Save with a changed name updates it (#38).
- [ ] Saving the link name "summer sale" shows the server's message under the link-name field (#42).
- [ ] Story reply (specific story, keyword "sale") changed to Story mention saves with scope "any", no story id and no keywords, and can go live (#48).

## Out of scope

- The server parts of Lane 8 — magnozy-be's iteration.
- The bell's per-team list (#31) and the hidden hello on starts without it (#35): other lanes.
- A choice between "once a day" and "every time" for the catch-all (the builder has no design for it yet).
