# Brief — Make the built screens a ditto of the prototype: builder preview link, corner radius, rate-limit page, trigger chip

<!--
Design to match: the Claude Design prototype "Magnozy v4 Conversations", version 1797477817-d685
(https://claude.ai/artifact/1KBZugkMytZqhWmQkQ1WNw). Issues collected on 17 Dec 2026 by comparing
magnozy-fe 89e51c1 (on magnozy-be 0def0db, seeded demo data) side by side with that version.
-->

## What changes

1. **automation-builder** (adding and editing an automation). The phone preview follows the section being worked on, as in the prototype:
   - **When:** hovering (after 130 ms), focusing, clicking, or scrolling a section into view.
   - **What happens:** the preview switches to that section's surface (Post or Direct message), scrolls to the matching part, and outlines it.
   - **Sections:** trigger and where, story, keywords, public reply, hello message, follow ask, collect email or phone, main message, tags.
   - **Scroll and hover:** scrolling the form drives the same switch, with a short lock so hover and scroll don't fight.
   - **Dry run:** while it runs, nothing is outlined.
   - **Today:** hovering a section leaves the preview unchanged (verified on Where, Keywords, Public reply, Hello).
2. **Corner radius matches the prototype on every component.** One radius per component kind, kept as theme tokens where shared. Measured differences (prototype → today):

   | Component | Prototype | Today |
   |---|---|---|
   | Automation and broadcast list rows | 20 px | 24 px |
   | Keyword chips on rows and in the builder | 12 px speech bubble | full pill |
   | Search boxes (audience, inbox) | 12 px | 20 px |
   | Builder header name field | 10 px, 39 px tall | full pill, 30 px |
   | "Try a message" field | 12 px | 16 px |
   | Row checkboxes | 7 px | 6 px |
   | Hero highlight marks | 9 px | 10 px |

   The builder step cards, the scope tiles and the automation row icon tiles are measured against the prototype's CSS during kickoff.
3. **Every screen** (sign-in, onboarding, workspaces, automations, new-automation, automation-builder, inbox, audience, contact-detail, broadcasts, broadcast-editor, broadcast-report, connect-instagram, settings-*) gets a side-by-side check with the prototype at 375 px and 1440 px. Radius, height, spacing, colour, icon or tag differences found there are fixed in the same row as their screen.
4. **automations:** a row whose trigger takes no keywords (tag added or removed, ad tap, fallback reply, starter question) shows what starts it ("Tag: waitlist", "Any ad tap", "Anything else") instead of the "Their words" chip.
5. **All screens:** a 429 from the API shows the shared rate-limit notice, with a countdown from `Retry-After` and a retry, instead of the full-page "Something went wrong". The same applies to the workspaces list's load error.

## Why

Creators see magnozy-fe, not the prototype. Small differences in corner radius, and a preview that doesn't follow the edit, make the build feel less finished than the agreed design. The 429 page made four screens look broken in testing.

## Affected screens, entities and routes

- **Screens:** automation-builder, new-automation, automations, inbox, audience, contact-detail, broadcasts, broadcast-editor, broadcast-report, workspaces, sign-in, onboarding, connect-instagram, settings-* (radius and ditto check), and something-went-wrong (429 handling).
- **Entities:** none.
- **Routes:** none (no API change; reads the existing `Retry-After` header).

## Rules

- **The prototype version above is the reference.** Where it and the code differ, the prototype wins, except for the Standing deviations kept on purpose:
  - the passkey button stays hidden until passkey sign-in ships;
  - cookie consent;
  - search and notifications in the top bar;
  - Dry run;
  - table footer counts;
  - trigger-family chip colours;
  - "Unknown" follow state;
  - broadcast row actions shown on mouse hover (decided 17 Dec 2026).
- **Radius values come from the prototype's CSS,** not from rendered pixels.
- **Preview link:**
  - Works with keyboard focus as well as pointer.
  - Under reduced motion, the preview switches without the scroll animation.
- **429 handling:** never loses what the person typed.

## Acceptance criteria

- [ ] Hovering or focusing each builder section switches the preview surface and outlines its part within 300 ms; scrolling the form does the same; checked at 1440 px.
- [ ] Every component in the radius table renders at the prototype value at 375 px and 1440 px.
- [ ] No automation row shows "Their words" for a trigger that cannot have keywords.
- [ ] A forced 429 on the broadcast report, new broadcast, connect and workspaces screens shows the rate-limit notice, never the 500 page.
- [ ] Every listed screen passes the side-by-side ditto check, or its difference is a Standing deviation with a reason.
- [ ] Lint, typecheck and unit tests pass; each changed component has its test updated.

## Out of scope

- **Backend:** no change to magnozy-be.
- **No new features or new screens.**
- **Prototype updates:** the 17 Dec ones are already in version 1797477817-d685.
- **Dark mode:** each screen's light-mode radius and layout carry over unchanged; dark-only colours are not re-audited.
