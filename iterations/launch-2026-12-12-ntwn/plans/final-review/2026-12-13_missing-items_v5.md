# Magnozy launch — missing and incomplete items (frontend + backend)

Source: the final side-by-side review of 431 screen states (build 0cfd3dd, 13 Dec 2026, after thirteen fix rounds; 0 fail), viewer: https://claude.ai/artifact/9FGbQkVnnGKt9pQqEkDhgM. Every screen in the prototype is built; no prototype screen, popup, menu or dropdown is missing outright. What remains is listed below.

## Frontend

### Missing screens

- **None.** All 35 prototype screens exist in the build.
- Prototype-only surfaces with nothing to build: the prototype screen gallery (a design tool), and the four simulated Meta login steps plus "other stage" — the app hands off to Meta's real login instead.
- Broadcast report for scheduled / waiting / cancelled broadcasts: the app only opens a report for sending or sent broadcasts; the prototype has no frame for the other three either.

### Missing popups and modals

- **None missing.** Every confirm, sheet and dialog in the prototype opens in the build.

### Missing menus and dropdowns

- **None missing.** Menus, filters and status dropdowns match the prototype (40px rows).

### Missing buttons and interactions

- **"Open chat" on broadcast report recipients** — shown for every recipient who replied. Until magnozy-be sends `conversation_id` (B21/B53) it opens the Inbox searched for that contact's handle rather than the thread itself (D189).
- **Followers line on the onboarding Done row and account list** — hidden until magnozy-be sends `followers_count` (B50).
- **Unlink Google** — built, but not verifiable here (needs a real Google sign-in).
- **Stripe card entry** — the card fields are Stripe's own hosted form (Stripe Elements), so typing a real card needs Stripe test keys. The result after adding a card (the card on file and the "Visa ending 4242 added" toast) is built and compared.

### Other incomplete frontend elements (visual differences still open)

**None.** No state fails the final review: every frontend difference found in the twelve fix rounds was fixed and re-checked. Small, deliberate differences are logged as decisions D1–D185 in plans/decisions.md.

### Not verifiable in this environment (pending)

- **None.**

### Not applicable — prototype-only stand-ins (D187)

- connect-instagram · meta-login-step-1 · desktop — Not applicable (D187): the prototype's 'Simulated page' stands in for Instagram's own login; the app sends the user to the real Instagram page, and magnozy must not draw a copy of it
- connect-instagram · meta-login-step-1 · phone — Not applicable (D187): the prototype's 'Simulated page' stands in for Instagram's own login; the app sends the user to the real Instagram page, and magnozy must not draw a copy of it
- connect-instagram · meta-login-step-2 · desktop — Not applicable (D187): the prototype's 'Simulated page' stands in for Instagram's own login; the app sends the user to the real Instagram page, and magnozy must not draw a copy of it
- connect-instagram · meta-login-step-3 · desktop — Not applicable (D187): the prototype's 'Simulated page' stands in for Instagram's own login; the app sends the user to the real Instagram page, and magnozy must not draw a copy of it
- shell · prototype-screens-gallery · desktop — Not applicable (D187): marked 'PROTOTYPE ONLY' in the design; a scenario switcher for the designer, not an app screen
- shell · prototype-screens-gallery · phone — Not applicable (D187): marked 'PROTOTYPE ONLY' in the design; a scenario switcher for the designer, not an app screen

## Backend (for later development — nothing implemented)

The full specification — routes, request formats, response formats, functionality and the frontend integration point for each — is in **`2026-12-13_backend-api-requirements_v6.md`** (55 items, B1–B55, every route checked against magnozy-be's source; magnozy-be was not changed). Summary of the frontend integration points still on mock data or reduced until the backend lands:

| Frontend place               | Needs (backend item)                                                              | Until then                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Instagram connect return     | callback address `/callback/meta` (P0)                                            | connect cannot complete until fixed                                                          |
| Workspace invitation link    | invite email link + token route (P1)                                              | fixture marked REPLACE_WITH_API                                                              |
| Onboarding goals             | the design's 4 goals (P1)                                                         | goal sent empty                                                                              |
| Contact tags                 | create tag / catalog includes contact tags (P1, B42)                              | tags derived from contacts                                                                   |
| Broadcasts                   | duplicate, per-recipient report, opened stat, conversation_id (P1, B21, B43, B53) | fixtures marked REPLACE_WITH_API                                                             |
| Billing                      | retry payment (P1)                                                                | fixture marked REPLACE_WITH_API                                                              |
| Inbox                        | hand-over, quiet hours, mark unread, search by text, reactions (P1–P2, B44, B46)  | reduced or fixture-backed (see doc)                                                          |
| Connected accounts           | automations total, followers, business names, last sync (B47, B49–B51, B55)       | counted client-side / "Meta business" until business_name is sent                            |
| Connect from another browser | save the grant without a session (B54)                                            | the "Instagram said yes" page shows; accounts are chosen by connecting again where signed in |
| Automations                  | keyword-less go-live refusal, new-follower trigger (B48, P3)                      | frontend warns; trigger hidden                                                               |
| Security                     | revoke all devices, step-up retry_after (P2, B52)                                 | reduced (see doc); client-side countdown                                                     |
