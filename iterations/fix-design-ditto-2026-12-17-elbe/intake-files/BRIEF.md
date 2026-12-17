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

6. **Real post and reel pictures instead of colour blocks** (automation-builder, new-automation, automations):
   - **Post picker** ("One post", "From this post on"): shows each post's or reel's own thumbnail, from the existing media list (`thumbnail_url` for reels and videos, `media_url` for images, the first child for carousels), with a reel or carousel mark. Today it shows coloured gradient tiles.
   - **Live phone preview:** shows the picked post or reel itself, with its picture, caption, like count and the account's avatar and username. For "Any post" or "Your next post", it shows the account's latest post, marked as an example. Today it shows a gradient square reading "your post".
   - **Automation list rows** for a picked post or reel: show its thumbnail as a small square beside the name, matched from the account's media list by `target_instagram_media_id`. If a post can't be found (deleted, or older than the list), show the post-deleted problem the list already uses.
   - **No picture available** (still loading, or a missing URL): show a neutral placeholder with the post type icon, never a random colour.

7. **Native form controls are replaced by the shared shadcn components with our theme**, matching the prototype's pickers where it has them (all screens). Counted in `src/` on 17 Dec 2026, tests excluded:

   | Native control | Count | Replace with |
   |---|---|---|
   | `type="date"`, `type="time"`, `type="datetime-local"` | 1, 1, 4 | Date picker: the shared `calendar` in a `popover`. Time picker: a themed hour, minute and AM/PM select. Both look like the prototype's "Date range" and schedule pickers (custom-property Birthday, broadcast schedule, automation date range) |
   | `<select>` | 7 | A new shared `select` (shadcn Select on Radix), themed |
   | visible `type="checkbox"` | 2 | The shared `checkbox` |
   | visible `type="radio"` | 11 | The shared `radio-group`, or `toggle-group` where the prototype shows segmented buttons |
   | raw `<textarea>` | 4 | The shared `textarea` |

   - **Kept, as Standing deviations:**
     - number fields stay the shared `input` with `type="number"`;
     - a native control that is visually hidden behind a styled one (file inputs behind an upload button, a radio inside a styled tile) stays when its styled face already matches the prototype.
   - **Each picker:** keyboard-usable, labelled, shows the workspace's date and time format, and opens as a bottom sheet on phones like the other pickers.

8. **Popups open once and stay still while their data loads** (every dialog, sheet and drawer: builder, new-automation, contact-detail, broadcast-report, broadcast-editor, connect-instagram, settings, switcher).
   - **Today:** the popup opens with a skeleton, then flickers when the data arrives. It appears to re-open (its enter animation plays again) and changes size.
   - **Likely cause** (to confirm at kickoff): the loading surface (`LazyOverlay`'s pending surface, or a skeleton fallback) is a separate popup that gets swapped for the real one.
   - **Required behaviour:**
     - **One popup from open to close:** the same frame stays mounted from the first frame to the last, and its enter animation runs once.
     - **Skeleton matches the final layout:** same width and height, same header and footer, so nothing jumps when data arrives.
     - **Data fades in:** the loaded content replaces the skeleton with a short fade (about 150 ms, none under reduced motion), never a re-open.
     - **Refetches don't flash:** a refetch keeps showing the old data, never the skeleton again.
     - **Fast loads skip the skeleton:** if data comes back within about 200 ms, no skeleton shows at all.
     - **Focus holds:** focus stays where it was, and the scroll position holds.
   - **Same rules for page-level skeletons:** list pages (automations, inbox, audience, broadcasts) don't jump when their data arrives.

9. **Every list loads 20 at a time and loads more on scroll** (automations, inbox, audience, broadcasts, broadcast-report recipients, contact activity, settings-members, settings-sessions, settings-audit-log, settings-api-keys, billing invoices, post picker, decided 17 Dec 2026).
   - **Today the page sizes differ:** automations 24 (no loading more), inbox 30, audience 40 and 50, broadcasts 20.
   - **One shared page size:** a constant of 20 for every list.
   - **Loading more:** the next 20 load when the person nears the bottom (the shared infinite-scroll pattern on the backend's cursor), shown as a small spinner row in the list's own style.
   - **If a load fails:** a "Load more" button replaces the spinner.
   - **End of the list:** nothing more is shown.
   - **Counts:** the "N people" footer and every hero count come from the API, not from the rows loaded so far.
   - **Stable rows:** rows don't jump while more load, and filters, search and sort reset to the first 20.

## Why

Creators see magnozy-fe, not the prototype. Small differences in corner radius, and a preview that doesn't follow the edit, make the build feel less finished than the agreed design. The 429 page made four screens look broken in testing.

## Affected screens, entities and routes

- **Screens:** automation-builder, new-automation, automations, inbox, audience, contact-detail, broadcasts, broadcast-editor, broadcast-report, workspaces, sign-in, onboarding, connect-instagram, settings-* (radius and ditto check), and something-went-wrong (429 handling).
- **Entities:** none.
- **Routes:** no API change.
  - The 429 handling reads the existing `Retry-After` header.
  - The thumbnails read the existing `GET /api/v1/app/social/instagram/accounts/:channel_account_id/media` (`media_url`, `thumbnail_url`, `media_type`, children), and the automation's existing `target_instagram_media_id`.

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
- [ ] The post picker, the live preview and the automation rows show the real post or reel picture when the media list has one, with a neutral placeholder otherwise; no coloured gradient tiles remain. Checked with mocked media in tests, since local demo data has no real Instagram pictures.
- [ ] No visible native date, time, datetime, select, checkbox, radio or textarea control remains; each is the themed shared component, and the date and time pickers match the prototype's.
- [ ] Opening each popup with a slowed network (a 1 s API delay) shows exactly one enter animation, no size change at the moment data arrives, and no skeleton on a refetch. Checked by recording the popup frame's size and animation count in a browser test.
- [ ] Every listed list requests 20 rows, loads the next 20 on scroll, shows "Load more" after a failed load, and keeps its counts correct. Checked with 45 seeded rows (3 loads).
- [ ] Lint, typecheck and unit tests pass; each changed component has its test updated.

## Out of scope

- **Backend:** no change to magnozy-be.
- **No new features or new screens.**
- **Prototype updates:** the 17 Dec ones are already in version 1797477817-d685.
- **Dark mode:** each screen's light-mode radius and layout carry over unchanged; dark-only colours are not re-audited.
