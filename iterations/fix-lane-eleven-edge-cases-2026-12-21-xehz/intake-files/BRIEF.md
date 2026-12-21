# Brief — Lane 11 of the Round 2 bug run (website side): a billing start day that is the same everywhere, a workspace URL rule like the server's, and plan-locked builder parts that say so

Source: the "Magnozy QA · Round 2 · New Bugs on Latest Code (19 Dec 2026)" page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir), a test run against the latest code. This brief covers the website side of Lane 11: #23 (TIM-2), #81 (ACCT-6) and the website part of #39 (DMAUTO-5). The server side is magnozy-be's sibling iteration of the same name (#33, #80, #83 and the server part of #39: the plan refusal names the feature in words). Every bug was checked against `main` (`a7666db`) before planning: all three website bugs are still present. #80 needs no website change: the invite page already shows its `revoked` copy for the state the server will now answer.

## What changes

1. **The billing start day is a calendar day (#23).** The dark "DMs sent" box on Settings → Billing says "since 1 Dec" for every viewer, whatever their device or chosen time zone: the start day is worked out as a calendar day from `resets_on` and shown as a calendar day, never as a UTC instant.
2. **The workspace URL follows the server's rule (#81).** In "Create workspace", a URL with a dash at the start or end, or two dashes in a row (`-shop-`, `a--b`), is refused under the field before sending: "Use letters and numbers, with single dashes between them." A refusal the server still sends for the URL (400 `body.slug`, 409 organization slug taken) shows under the URL field, not as a vague toast.
3. **Plan-locked builder parts say so (#39, website part).** On a plan without them, "Ask for their email", "Ask for their phone number" and "Reply like a person" show the "Creator" pill and the note "On the Creator plan. Upgrade in Billing to switch it on.", and their switch cannot be turned on. On a plan with them nothing changes.

## Why

Each was seen on the latest code: US, Canada and Brazil viewers read "since 30 Nov" every month; a workspace URL the server refuses passes the form and ends in "Invalid values for fields in request"; and on the Free plan the email switch looks normal, saves, and only go-live says `"email_ask" needs a higher plan.`

## Affected screens, entities and routes

- Screens: Settings → Billing (the DMs box); the Create workspace dialog (`/workspaces`); the automation builder (Collect section, Reply like a person).
- Entities: billing entitlements (`limits.direct_messages.resets_on`, plan features), organization (slug), automation (steps.email, steps.phone, reply like a person).
- Routes: no new route. Read: `GET /billing/entitlements`; `POST /tenancy/organizations` (400 `body.slug`, 409 slug taken).

## Rules

- Reuse before create: `localDateOf` / `formatDate(…, { civilDay: true })` for #23; one slug rule pinned to the server's `SLUG_REGEX` by a test, and `mapValidationErrors` for the server's field errors in #81; the existing `creator` / `creatorNote` keys (`edit.constants.ts`) and the existing entitlements read for #39. Improve them in place, never a second one.
- Every new line through react-i18next keys in all 11 locales (English first); data-testids per fe-e2e-testids; semantic tokens only; logical (RTL-safe) classes.
- The server decides: the website mirrors magnozy-be's rules with one constant each, pinned by a test.
- Never fix a server bug here.

## Acceptance criteria

- [ ] With `resets_on = 2027-01-01`, the DMs box says "since 1 Dec" in New York, Los Angeles, São Paulo, London and Kolkata (#23).
- [ ] `-shop-`, `shop-`, `-shop` and `a--b` are refused under the URL field before sending, with "Use letters and numbers, with single dashes between them."; `my-shop` and `shop2` pass; a server 400 `body.slug` or 409 slug taken shows under the URL field (#81).
- [ ] On a plan without `email_ask` / `phone_ask` / `reply_like_person`, each part shows the Creator pill and note and its switch cannot be turned on; on a plan with them, the parts look and work as before (#39).

## Out of scope

- The server parts of Lane 11: #33, #80, #83 and the server part of #39 — magnozy-be's iteration.
- A website button for the data export (#33 has none today).
- Every other bug of the run (other lanes).
