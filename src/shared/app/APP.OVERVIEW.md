# `src/shared/app/`

The organization shell's section model and app-wide helpers (not `src/app/`, the application shell):
`app` is the code name of this layer and of its `app` i18n namespace.

- `app.constants.ts` — the `app` i18n namespace's keys: section names and descriptions, the
  organization clock's words (`clock.todayTime`, `clock.dayTime`) and each tone's name. The namespace
  loads with the organization shell, so any shared hook or component reads it.
- `app-sections.ts` — the sections in nav order (`APP_SECTION_ORDER`), `isAppSection` and
  `appSectionForPath` (the section a URL is in: its first segment under the organization).
  `app-section-icons.ts` holds each section's icon, apart so `app-sections.ts` stays free of icon
  imports.
- `app-tones.ts` — each section's tone (`SECTION_TONES`) and `TONE_CLASSES`: every tone's utilities as
  full literals (bg, ink, surface, fill, border, dot, halo, ring, a picked badge's `selected` /
  `selectedHover`, hover, a list row's active and picked states, and the row edges) — never build
  `bg-tone-${tone}`, Tailwind would not generate it. `app-tone-label.ts` gives an untoned label a
  stable tone (`toneForLabel`) and reads a tone the backend served (`servedTone`).
- `app-greeting.ts` — `greetingFor(hour)`: morning before 12:00, afternoon until 17:00, else evening;
  one rule for the boot splash and the Dashboard.
- `starter-message.ts` — the words of our own starter messages that promise a button, in every
  language, and `missingStarterLink`: the builder, the Automations list and onboarding never offer to
  go live with such a message while it has no link (Undo of a delete puts a live one back as it was).
  `brokenLinkPromise` does the same in the builder and the list for the ready-made hello and follow
  request, which promise a link some message must give (#24); the owner's own words never count.
- `app-phone.ts` — phones and handles as the app shows and opens them: E.164 storage, `+91 98250 44120`
  display, `tel:`, WhatsApp and Instagram links. `app-phone-field.ts` is the mobile field as it is
  typed (the prefix box, the ten digits), kept apart so only the lazy drawers load it.

The values these files build on (sections, tones, weekdays, delete reasons) are
`src/shared/api/app/app-schema.ts`; the organization clock is `src/shared/api/app/app-time.ts` (read
through `src/shared/hooks/useAppClock/`).
