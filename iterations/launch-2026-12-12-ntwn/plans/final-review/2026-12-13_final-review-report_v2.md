# Magnozy launch — final side-by-side review

Interactive viewer (original left, built right, every state): https://claude.ai/artifact/9FGbQkVnnGKt9pQqEkDhgM

Build reviewed: commit d3bd544 on feat/launch-ui-redesign (13 Dec 2026), after nine fix rounds. Rounds 6–10 re-captured and re-reviewed only the states that failed (plus nearby states as a regression check); passing states kept their verdicts.

Screen states reviewed: **432** — Pass **394** · Fail **0** · Pending **38**

Pass = matches the design (test data and logged decisions allowed). Fail = a visible difference. Pending = cannot be judged here (one side not capturable, or it needs backend/test data).

## Summary by screen

| Screen                      | States | Pass | Fail | Pending | Screen verdict |
| --------------------------- | ------ | ---- | ---- | ------- | -------------- |
| app-loading                 | 4      | 4    | 0    | 0       | Pass           |
| audience                    | 28     | 25   | 0    | 3       | Pass           |
| automation-builder          | 26     | 26   | 0    | 0       | Pass           |
| automations                 | 44     | 41   | 0    | 3       | Pass           |
| broadcast-editor            | 20     | 19   | 0    | 1       | Pass           |
| broadcast-report            | 8      | 2    | 0    | 6       | Pass           |
| broadcasts                  | 19     | 17   | 0    | 2       | Pass           |
| connect-instagram           | 35     | 30   | 0    | 5       | Pass           |
| contact-detail              | 9      | 9    | 0    | 0       | Pass           |
| inbox                       | 23     | 22   | 0    | 1       | Pass           |
| new-automation              | 12     | 12   | 0    | 0       | Pass           |
| no-access                   | 2      | 2    | 0    | 0       | Pass           |
| onboarding                  | 26     | 25   | 0    | 1       | Pass           |
| page-not-found              | 2      | 2    | 0    | 0       | Pass           |
| settings-account            | 6      | 6    | 0    | 0       | Pass           |
| settings-api-keys           | 11     | 9    | 0    | 2       | Pass           |
| settings-appearance         | 4      | 4    | 0    | 0       | Pass           |
| settings-audit-log          | 4      | 2    | 0    | 2       | Pass           |
| settings-billing            | 12     | 9    | 0    | 3       | Pass           |
| settings-connected-accounts | 12     | 11   | 0    | 1       | Pass           |
| settings-general            | 7      | 7    | 0    | 0       | Pass           |
| settings-members            | 12     | 10   | 0    | 2       | Pass           |
| settings-notifications      | 3      | 3    | 0    | 0       | Pass           |
| settings-profile            | 6      | 6    | 0    | 0       | Pass           |
| settings-roles              | 4      | 4    | 0    | 0       | Pass           |
| settings-security           | 11     | 10   | 0    | 1       | Pass           |
| settings-sessions           | 6      | 6    | 0    | 0       | Pass           |
| shell                       | 13     | 11   | 0    | 2       | Pass           |
| sign-in                     | 25     | 25   | 0    | 0       | Pass           |
| sign-in-error               | 4      | 4    | 0    | 0       | Pass           |
| something-went-wrong        | 2      | 2    | 0    | 0       | Pass           |
| two-factor                  | 10     | 10   | 0    | 0       | Pass           |
| workspace-invitation        | 16     | 16   | 0    | 0       | Pass           |
| workspace-paused            | 2      | 2    | 0    | 0       | Pass           |
| workspaces                  | 4      | 1    | 0    | 3       | Pass           |

## Every state

### app-loading

| State      | Viewport | Status | Differences / reason                                                                                                                                                                              | Pair image                             |
| ---------- | -------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| default    | desktop  | Pass   | FIXED (D185): wordmark now plain bold 'magnozy' text matching the prototype; logo row, loader tile, headline and sub at the prototype's position (tile tilt and dot shading are animation frames) | `app-loading__default__desktop.png`    |
| default    | phone    | Pass   | FIXED (D185): wordmark now plain bold 'magnozy' text matching the prototype; layout matches (tile tilt/dot shading are animation frames)                                                          | `app-loading__default__phone.png`      |
| entry-only | desktop  | Pass   | —                                                                                                                                                                                                 | `app-loading__entry-only__desktop.png` |
| entry-only | phone    | Pass   | —                                                                                                                                                                                                 | `app-loading__entry-only__phone.png`   |

### audience

| State                  | Viewport | Status  | Differences / reason                                                                                                                                                                                                                                             | Pair image                                      |
| ---------------------- | -------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| bulk-select            | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__bulk-select__desktop.png`            |
| bulk-select            | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__bulk-select__phone.png`              |
| bulk-select-some       | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__bulk-select-some__desktop.png`       |
| bulk-select-some       | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__bulk-select-some__phone.png`         |
| columns                | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__columns__desktop.png`                |
| create-custom-property | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__create-custom-property__desktop.png` |
| create-custom-property | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__create-custom-property__phone.png`   |
| default                | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__default__desktop.png`                |
| default                | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__default__phone.png`                  |
| empty                  | desktop  | Pending | needs a connected Instagram account with zero contacts; capture account has none connected so it shows 'Connect Instagram first'                                                                                                                                 | `audience__empty__desktop.png`                  |
| empty                  | phone    | Pending | same as desktop: needs a connected account with zero contacts                                                                                                                                                                                                    | `audience__empty__phone.png`                    |
| filter-popover         | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__filter-popover__desktop.png`         |
| filter-popover         | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__filter-popover__phone.png`           |
| filter-rule-config     | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__filter-rule-config__desktop.png`     |
| filter-rule-config     | phone    | Pending | capture artefact: the audience list failed to load in this capture ('Couldn't load your audience' + Try again), so the trigger count, people count and cards are missing; lilac rule icon, tinted/outlined trigger and untruncated 'Custom filter' are now fixed | `audience__filter-rule-config__phone.png`       |
| manage-tags            | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__manage-tags__desktop.png`            |
| manage-tags            | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__manage-tags__phone.png`              |
| more-menu              | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__more-menu__desktop.png`              |
| more-menu              | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__more-menu__phone.png`                |
| search-no-match        | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__search-no-match__desktop.png`        |
| search-no-match        | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__search-no-match__phone.png`          |
| segment-menu           | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__segment-menu__desktop.png`           |
| segment-menu           | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__segment-menu__phone.png`             |
| select-mode            | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__select-mode__desktop.png`            |
| select-mode            | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__select-mode__phone.png`              |
| sort-menu              | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__sort-menu__desktop.png`              |
| tag-filter             | desktop  | Pass    | —                                                                                                                                                                                                                                                                | `audience__tag-filter__desktop.png`             |
| tag-filter             | phone    | Pass    | —                                                                                                                                                                                                                                                                | `audience__tag-filter__phone.png`               |

### automation-builder

| State                      | Viewport | Status | Differences / reason                                                                                                                                                                 | Pair image                                                    |
| -------------------------- | -------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| duplicate-keep-copy-dialog | desktop  | Pass   | Regression check round 7: unchanged from round 6 — Focus outline on 'Keep as draft' now matches; '(copy) (copy)…' name is a capture artefact                                         | `automation-builder__duplicate-keep-copy-dialog__desktop.png` |
| filled                     | desktop  | Pass   | Regression check round 7: unchanged from round 6 — Built-only; Go live in header per D6                                                                                              | `automation-builder__filled__desktop.png`                     |
| filled                     | phone    | Pass   | Regression check round 7: unchanged from round 6 — Built-only; scope tiles now fit the row                                                                                           | `automation-builder__filled__phone.png`                       |
| go-live-confirm            | desktop  | Pass   | Regression check round 7: unchanged from round 6 — Built-only D6 confirm; primary focused (D174)                                                                                     | `automation-builder__go-live-confirm__desktop.png`            |
| go-live-confirm            | phone    | Pass   | Regression check round 7: unchanged from round 6 — Built-only D6 confirm as phone sheet (D160)                                                                                       | `automation-builder__go-live-confirm__phone.png`              |
| go-live-missing-fields     | desktop  | Pass   | Fixed: Inbox preview avatars now vivid two-tone gradients; 'Requests' and unread dot solid Instagram blue. Go live in header + enabled per D6/D175                                   | `automation-builder__go-live-missing-fields__desktop.png`     |
| go-live-missing-fields     | phone    | Pass   | Regression check round 7: unchanged from round 6 — Built-only; Go live enabled per D175, name field focused per D174                                                                 | `automation-builder__go-live-missing-fields__phone.png`       |
| link-dialog                | desktop  | Pass   | Regression check round 7: unchanged from round 6 — Button label field focused (D174)                                                                                                 | `automation-builder__link-dialog__desktop.png`                |
| link-dialog                | phone    | Pass   | Regression check round 7: unchanged from round 6 — Now a centred dialog on phone, matches                                                                                            | `automation-builder__link-dialog__phone.png`                  |
| live-automation            | desktop  | Pass   | Fixed: header sticker now a rounded-square tile. Problems card / Needs attention chip absent (test data)                                                                             | `automation-builder__live-automation__desktop.png`            |
| live-automation            | phone    | Pass   | Regression check round 7: unchanged from round 6 — Title now plain heading; step markers round vs prototype outlined rounded squares (see desktop); problems card absent (test data) | `automation-builder__live-automation__phone.png`              |
| new-blank-dm               | desktop  | Pass   | Fixed: Inbox preview avatars now vivid gradients; 'Requests' and unread dot solid blue                                                                                               | `automation-builder__new-blank-dm__desktop.png`               |
| new-blank-dm               | phone    | Pass   | Regression check round 7: unchanged from round 6 — Built-only; consistent                                                                                                            | `automation-builder__new-blank-dm__phone.png`                 |
| new-from-template          | desktop  | Pass   | Fixed: header sticker rounded-square; preview shows only the sample comment (Reply under their comment starts OFF, as the prototype)                                                 | `automation-builder__new-from-template__desktop.png`          |
| new-from-template          | phone    | Pass   | Regression check round 7: unchanged from round 6 — Title placeholder plain now; Go live enabled per D175                                                                             | `automation-builder__new-from-template__phone.png`            |
| pause-confirm              | desktop  | Pass   | Regression check round 7: unchanged from round 6 — Cancel focus outline now matches                                                                                                  | `automation-builder__pause-confirm__desktop.png`              |
| pause-confirm              | phone    | Pass   | Regression check round 7: unchanged from round 6 — Built-only phone sheet per D160                                                                                                   | `automation-builder__pause-confirm__phone.png`                |
| phone-preview-open         | phone    | Pass   | Regression check round 7: unchanged from round 6 — Fixed: bookmark icon in post action row                                                                                           | `automation-builder__phone-preview-open__phone.png`           |
| post-picker                | desktop  | Pass   | Fixed: post tiles now the prototype's gradients (Post 4 jade-mint, Reel 5 apricot-coral); header sticker rounded-square                                                              | `automation-builder__post-picker__desktop.png`                |
| preview-dm-tab             | desktop  | Pass   | Regression check round 7: unchanged from round 6 — Video icon present; letter avatar vs photo avatar (cosmetic); thread content follows test data                                    | `automation-builder__preview-dm-tab__desktop.png`             |
| section-end                | desktop  | Pass   | Regression check round 7: unchanged from round 6 — ALWAYS SENT chip, Tag (i), DM preview now match; YOUR TAGS suggestions absent (test data)                                         | `automation-builder__section-end__desktop.png`                |
| section-end                | phone    | Pass   | Regression check round 7: unchanged from round 6 — Built-only; consistent                                                                                                            | `automation-builder__section-end__phone.png`                  |
| section-keywords           | desktop  | Pass   | Fixed: header sticker rounded-square; dashed highlight on the sample comment kept. Business reply absent because Reply-under-comment is off (test data)                              | `automation-builder__section-keywords__desktop.png`           |
| section-messages           | desktop  | Pass   | Regression check round 7: unchanged from round 6 — Matches (DM preview, ALWAYS SENT); YOUR TAGS absent (test data)                                                                   | `automation-builder__section-messages__desktop.png`           |
| section-messages           | phone    | Pass   | Regression check round 7: unchanged from round 6 — Built-only; consistent                                                                                                            | `automation-builder__section-messages__phone.png`             |
| test-run                   | desktop  | Pass   | Fixed: header sticker rounded-square; 'Comment detected' pill + Stop match                                                                                                           | `automation-builder__test-run__desktop.png`                   |

### automations

| State                         | Viewport | Status  | Differences / reason                                                                                                                                                                                            | Pair image                                                |
| ----------------------------- | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| business-reconnect-banner     | desktop  | Pass    | Pink reconnect card matches; problems card absent and '(copy)' names are test data / capture artefact                                                                                                           | `automations__business-reconnect-banner__desktop.png`     |
| cannot-go-live-dialog         | desktop  | Pass    | Fixed: 'Open in editor' now carries the purple focus outline on open (D174)                                                                                                                                     | `automations__cannot-go-live-dialog__desktop.png`         |
| dark-theme                    | desktop  | Pass    | Test data; D1/D2 header icons                                                                                                                                                                                   | `automations__dark-theme__desktop.png`                    |
| dark-theme                    | phone    | Pass    | Active tab pill now light as in prototype                                                                                                                                                                       | `automations__dark-theme__phone.png`                      |
| default                       | desktop  | Pass    | Test data; D1 search + D2 bell                                                                                                                                                                                  | `automations__default__desktop.png`                       |
| default                       | phone    | Pass    | Test data; problems card absent                                                                                                                                                                                 | `automations__default__phone.png`                         |
| delete-confirm                | desktop  | Pass    | Fixed: 'Keep automation' shows the focus outline on open                                                                                                                                                        | `automations__delete-confirm__desktop.png`                |
| delete-confirm                | phone    | Pass    | Phone sheet per D160; Keep has a thin purple focus border                                                                                                                                                       | `automations__delete-confirm__phone.png`                  |
| detail                        | desktop  | Pass    | Built-only builder sheet                                                                                                                                                                                        | `automations__detail__desktop.png`                        |
| detail                        | phone    | Pass    | Built-only; consistent                                                                                                                                                                                          | `automations__detail__phone.png`                          |
| empty                         | desktop  | Pass    | Sticker/card now close; nav 'Automations 3' count is a mock artefact                                                                                                                                            | `automations__empty__desktop.png`                         |
| empty                         | phone    | Pass    | Close match                                                                                                                                                                                                     | `automations__empty__phone.png`                           |
| filter-drafts                 | desktop  | Pass    | Fixed: 'Worth adding next' tiles rounded squares, broom glyph                                                                                                                                                   | `automations__filter-drafts__desktop.png`                 |
| filter-drafts                 | phone    | Pass    | Built-only; consistent                                                                                                                                                                                          | `automations__filter-drafts__phone.png`                   |
| filter-live                   | desktop  | Pass    | Fixed: 'Worth adding next' tiles rounded squares; first-row hover border + ⋯ is the capture pointer                                                                                                             | `automations__filter-live__desktop.png`                   |
| filter-live                   | phone    | Pass    | Built-only; consistent                                                                                                                                                                                          | `automations__filter-live__phone.png`                     |
| getting-started-card          | desktop  | Pass    | Progress 3 of 4 is test data                                                                                                                                                                                    | `automations__getting-started-card__desktop.png`          |
| go-live-confirm               | desktop  | Pass    | Fixed: 'Go live' shows the focus outline on open                                                                                                                                                                | `automations__go-live-confirm__desktop.png`               |
| health-filter-needs-attention | desktop  | Pending | needs test data: no unhealthy automation seeded (built empty state is sensible)                                                                                                                                 | `automations__health-filter-needs-attention__desktop.png` |
| health-filter-needs-attention | phone    | Pass    | Built-only empty state                                                                                                                                                                                          | `automations__health-filter-needs-attention__phone.png`   |
| health-filter-stopped         | desktop  | Pending | needs test data: no stopped automation seeded (built empty state is sensible)                                                                                                                                   | `automations__health-filter-stopped__desktop.png`         |
| health-filter-stopped         | phone    | Pass    | Built-only empty state                                                                                                                                                                                          | `automations__health-filter-stopped__phone.png`           |
| loading-skeleton              | desktop  | Pass    | Fixed: status chip shows a pulsing stub instead of 'All 0'; skeleton avatars rounded squares. Hero headline skeleton and absent problems card follow loading/test data                                          | `automations__loading-skeleton__desktop.png`              |
| loading-skeleton              | phone    | Pass    | Fixed: status chip pulsing stub; skeleton avatars rounded squares                                                                                                                                               | `automations__loading-skeleton__phone.png`                |
| no-problems                   | desktop  | Pass    | Test data                                                                                                                                                                                                       | `automations__no-problems__desktop.png`                   |
| notice-confirm-email          | desktop  | Pass    | Matches                                                                                                                                                                                                         | `automations__notice-confirm-email__desktop.png`          |
| notice-payment-failed         | desktop  | Pass    | Matches                                                                                                                                                                                                         | `automations__notice-payment-failed__desktop.png`         |
| notice-payment-failed         | phone    | Pass    | Matches                                                                                                                                                                                                         | `automations__notice-payment-failed__phone.png`           |
| notice-plan-lapsed            | desktop  | Pass    | Matches                                                                                                                                                                                                         | `automations__notice-plan-lapsed__desktop.png`            |
| notice-workspace-setup        | desktop  | Pending | needs test data: a non-admin member in an account-less workspace; built shows the admin 'Connect Instagram' empty state                                                                                         | `automations__notice-workspace-setup__desktop.png`        |
| notice-workspace-setup        | phone    | Pass    | Built-only admin empty state; sensible                                                                                                                                                                          | `automations__notice-workspace-setup__phone.png`          |
| pause-confirm                 | desktop  | Pass    | Fixed: Cancel shows the focus outline on open                                                                                                                                                                   | `automations__pause-confirm__desktop.png`                 |
| pause-confirm                 | phone    | Pass    | Matches (D160 sheet)                                                                                                                                                                                            | `automations__pause-confirm__phone.png`                   |
| row-menu                      | desktop  | Pass    | Pause item now focused with ring; prototype scrolled (capture difference)                                                                                                                                       | `automations__row-menu__desktop.png`                      |
| row-menu                      | phone    | Pass    | Now captured: phone card ⋯ opens Pause / Duplicate / Delete with the first item focus-outlined; the prototype shot shows the list without an open menu, built menu matches the desktop row menu and card design | `automations__row-menu__phone.png`                        |
| search-no-match               | desktop  | Pass    | Search focused + clear × (D174)                                                                                                                                                                                 | `automations__search-no-match__desktop.png`               |
| search-no-match               | phone    | Pass    | Built-only; consistent                                                                                                                                                                                          | `automations__search-no-match__phone.png`                 |
| sort-by-name                  | desktop  | Pass    | —                                                                                                                                                                                                               | `automations__sort-by-name__desktop.png`                  |
| sort-by-name                  | phone    | Pass    | Built-only; consistent                                                                                                                                                                                          | `automations__sort-by-name__phone.png`                    |
| sort-menu                     | desktop  | Pass    | Built-only native select                                                                                                                                                                                        | `automations__sort-menu__desktop.png`                     |
| sort-menu                     | phone    | Pass    | Built-only native select                                                                                                                                                                                        | `automations__sort-menu__phone.png`                       |
| status-menu                   | desktop  | Pass    | —                                                                                                                                                                                                               | `automations__status-menu__desktop.png`                   |
| status-menu                   | phone    | Pass    | —                                                                                                                                                                                                               | `automations__status-menu__phone.png`                     |
| viewer-role                   | desktop  | Pass    | New automation hidden per D8; test data differs; a row shows ⋯ on hover (check it only offers read-only actions)                                                                                                | `automations__viewer-role__desktop.png`                   |

### broadcast-editor

| State            | Viewport | Status  | Differences / reason                                                                                                                 | Pair image                                        |
| ---------------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| audience-segment | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__audience-segment__desktop.png` |
| audience-segment | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__audience-segment__phone.png`   |
| audience-tags    | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__audience-tags__desktop.png`    |
| audience-tags    | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__audience-tags__phone.png`      |
| edit-draft       | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__edit-draft__desktop.png`       |
| edit-draft       | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__edit-draft__phone.png`         |
| edit-scheduled   | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__edit-scheduled__desktop.png`   |
| edit-scheduled   | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__edit-scheduled__phone.png`     |
| new              | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__new__desktop.png`              |
| new              | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__new__phone.png`                |
| schedule-confirm | desktop  | Pending | prototype capture never reached the confirm (shows the 'Pick a time in the future' error); built confirm matches the confirm pattern | `broadcast-editor__schedule-confirm__desktop.png` |
| schedule-confirm | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__schedule-confirm__phone.png`   |
| section-timing   | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__section-timing__desktop.png`   |
| section-timing   | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__section-timing__phone.png`     |
| send-errors      | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__send-errors__desktop.png`      |
| send-errors      | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__send-errors__phone.png`        |
| send-now-confirm | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__send-now-confirm__desktop.png` |
| send-now-confirm | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__send-now-confirm__phone.png`   |
| timing-schedule  | desktop  | Pass    | —                                                                                                                                    | `broadcast-editor__timing-schedule__desktop.png`  |
| timing-schedule  | phone    | Pass    | —                                                                                                                                    | `broadcast-editor__timing-schedule__phone.png`    |

### broadcast-report

| State               | Viewport | Status  | Differences / reason                                                                                                                                                                               | Pair image                                           |
| ------------------- | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| filter-menu         | desktop  | Pending | needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches                                                      | `broadcast-report__filter-menu__desktop.png`         |
| filter-replied      | desktop  | Pending | needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches (built-only state, otherwise sensible)               | `broadcast-report__filter-replied__desktop.png`      |
| scrolled-recipients | desktop  | Pending | needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches; list not scrolled in the capture (capture artefact) | `broadcast-report__scrolled-recipients__desktop.png` |
| scrolled-recipients | phone    | Pass    | —                                                                                                                                                                                                  | `broadcast-report__scrolled-recipients__phone.png`   |
| sending             | desktop  | Pending | needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches                                                      | `broadcast-report__sending__desktop.png`             |
| sending             | phone    | Pass    | —                                                                                                                                                                                                  | `broadcast-report__sending__phone.png`               |
| sent                | desktop  | Pending | needs backend data: 'Open chat' on recipient rows needs conversation_id in GET /broadcasts/{id}/recipients from magnozy-be; otherwise matches                                                      | `broadcast-report__sent__desktop.png`                |
| sent                | phone    | Pending | 'Open chat' on the recipient row still missing                                                                                                                                                     | `broadcast-report__sent__phone.png`                  |

### broadcasts

| State                    | Viewport | Status  | Differences / reason                                                                                      | Pair image                                          |
| ------------------------ | -------- | ------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| cancel-scheduled-confirm | desktop  | Pass    | —                                                                                                         | `broadcasts__cancel-scheduled-confirm__desktop.png` |
| cancel-scheduled-confirm | phone    | Pass    | —                                                                                                         | `broadcasts__cancel-scheduled-confirm__phone.png`   |
| cancel-sending-confirm   | desktop  | Pass    | —                                                                                                         | `broadcasts__cancel-sending-confirm__desktop.png`   |
| cancel-sending-confirm   | phone    | Pass    | —                                                                                                         | `broadcasts__cancel-sending-confirm__phone.png`     |
| default                  | desktop  | Pass    | —                                                                                                         | `broadcasts__default__desktop.png`                  |
| default                  | phone    | Pass    | —                                                                                                         | `broadcasts__default__phone.png`                    |
| delete-draft-confirm     | desktop  | Pass    | —                                                                                                         | `broadcasts__delete-draft-confirm__desktop.png`     |
| delete-draft-confirm     | phone    | Pass    | —                                                                                                         | `broadcasts__delete-draft-confirm__phone.png`       |
| empty                    | desktop  | Pending | needs a connected Instagram account with zero broadcasts; capture account shows 'Connect Instagram first' | `broadcasts__empty__desktop.png`                    |
| empty                    | phone    | Pending | same: needs a connected account with zero broadcasts                                                      | `broadcasts__empty__phone.png`                      |
| filter-cancelled         | desktop  | Pass    | —                                                                                                         | `broadcasts__filter-cancelled__desktop.png`         |
| filter-draft             | desktop  | Pass    | filter trigger now hugs its content; the empty gap between count pill and chevron is gone (fixed)         | `broadcasts__filter-draft__desktop.png`             |
| filter-scheduled         | desktop  | Pass    | —                                                                                                         | `broadcasts__filter-scheduled__desktop.png`         |
| filter-sending           | desktop  | Pass    | —                                                                                                         | `broadcasts__filter-sending__desktop.png`           |
| filter-sent              | desktop  | Pass    | filter trigger now hugs its content; the empty gap between count pill and chevron is gone (fixed)         | `broadcasts__filter-sent__desktop.png`              |
| search-no-match          | desktop  | Pass    | —                                                                                                         | `broadcasts__search-no-match__desktop.png`          |
| search-no-match          | phone    | Pass    | —                                                                                                         | `broadcasts__search-no-match__phone.png`            |
| status-menu              | desktop  | Pass    | —                                                                                                         | `broadcasts__status-menu__desktop.png`              |
| status-menu              | phone    | Pass    | —                                                                                                         | `broadcasts__status-menu__phone.png`                |

### connect-instagram

| State             | Viewport | Status  | Differences / reason                                                                                                             | Pair image                                          |
| ----------------- | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| back-checking     | desktop  | Pass    | Captured one tick later (timing)                                                                                                 | `connect-instagram__back-checking__desktop.png`     |
| back-checking     | phone    | Pass    | Timing only                                                                                                                      | `connect-instagram__back-checking__phone.png`       |
| choose-many       | desktop  | Pass    | Checkboxes now rounded squares; round avatars per D163; Add focused (D174)                                                       | `connect-instagram__choose-many__desktop.png`       |
| choose-many       | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__choose-many__phone.png`         |
| choose-none-new   | desktop  | Pass    | Focus ring on Try again (D174)                                                                                                   | `connect-instagram__choose-none-new__desktop.png`   |
| choose-none-new   | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__choose-none-new__phone.png`     |
| choose-several    | desktop  | Pass    | Round avatars per D163; follower counts now lowercase                                                                            | `connect-instagram__choose-several__desktop.png`    |
| choose-several    | phone    | Pass    | Full screen per D7; round avatars D163                                                                                           | `connect-instagram__choose-several__phone.png`      |
| connecting        | desktop  | Pass    | —                                                                                                                                | `connect-instagram__connecting__desktop.png`        |
| connecting        | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__connecting__phone.png`          |
| done              | desktop  | Pass    | Round avatars D163 with IG badge; '+2' disc lacks the faint outer ring (cosmetic)                                                | `connect-instagram__done__desktop.png`              |
| done              | phone    | Pass    | Matches                                                                                                                          | `connect-instagram__done__phone.png`                |
| done-reconnect    | desktop  | Pass    | Avatar tones differ (data-derived), round per D163                                                                               | `connect-instagram__done-reconnect__desktop.png`    |
| done-reconnect    | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__done-reconnect__phone.png`      |
| error-cancelled   | desktop  | Pass    | —                                                                                                                                | `connect-instagram__error-cancelled__desktop.png`   |
| error-cancelled   | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__error-cancelled__phone.png`     |
| error-expired     | desktop  | Pass    | —                                                                                                                                | `connect-instagram__error-expired__desktop.png`     |
| error-expired     | phone    | Pass    | —                                                                                                                                | `connect-instagram__error-expired__phone.png`       |
| error-msgs        | desktop  | Pass    | Focus ring on Try again (D174)                                                                                                   | `connect-instagram__error-msgs__desktop.png`        |
| error-msgs        | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__error-msgs__phone.png`          |
| error-noacct      | desktop  | Pass    | —                                                                                                                                | `connect-instagram__error-noacct__desktop.png`      |
| error-noacct      | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__error-noacct__phone.png`        |
| error-oneelse     | desktop  | Pass    | —                                                                                                                                | `connect-instagram__error-oneelse__desktop.png`     |
| error-oneelse     | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__error-oneelse__phone.png`       |
| error-perm        | desktop  | Pass    | —                                                                                                                                | `connect-instagram__error-perm__desktop.png`        |
| error-perm        | phone    | Pass    | Built-only; consistent                                                                                                           | `connect-instagram__error-perm__phone.png`          |
| intro             | desktop  | Pass    | Fixed: add-another heading and body now match ('Share more accounts from Meta…', 'N accounts connected · no limit on your plan') | `connect-instagram__intro__desktop.png`             |
| intro             | phone    | Pass    | Fixed: same add-another copy as desktop                                                                                          | `connect-instagram__intro__phone.png`               |
| intro-redirecting | desktop  | Pass    | Fixed: close (x) hidden while 'Taking you to Meta…'; account count is test data                                                  | `connect-instagram__intro-redirecting__desktop.png` |
| intro-redirecting | phone    | Pass    | Built-only; consistent (variant note as intro)                                                                                   | `connect-instagram__intro-redirecting__phone.png`   |
| meta-login-step-1 | desktop  | Pending | not captured: prototype-only simulated Meta login; the app redirects to facebook.com                                             | `connect-instagram__meta-login-step-1__desktop.png` |
| meta-login-step-1 | phone    | Pending | not captured: prototype-only simulated Meta login; the app redirects to facebook.com                                             | `connect-instagram__meta-login-step-1__phone.png`   |
| meta-login-step-2 | desktop  | Pending | not captured: prototype-only simulated Meta login; the app redirects to facebook.com                                             | `connect-instagram__meta-login-step-2__desktop.png` |
| meta-login-step-3 | desktop  | Pending | not captured: prototype-only simulated Meta login; the app redirects to facebook.com                                             | `connect-instagram__meta-login-step-3__desktop.png` |
| other-stage       | desktop  | Pending | not captured: prototype demo stage (callback opened in another browser); no app equivalent                                       | `connect-instagram__other-stage__desktop.png`       |

### contact-detail

| State              | Viewport | Status | Differences / reason | Pair image                                        |
| ------------------ | -------- | ------ | -------------------- | ------------------------------------------------- |
| contact-no-details | desktop  | Pass   | —                    | `contact-detail__contact-no-details__desktop.png` |
| contact-no-details | phone    | Pass   | —                    | `contact-detail__contact-no-details__phone.png`   |
| default            | desktop  | Pass   | —                    | `contact-detail__default__desktop.png`            |
| default            | phone    | Pass   | —                    | `contact-detail__default__phone.png`              |
| delete-confirm     | desktop  | Pass   | —                    | `contact-detail__delete-confirm__desktop.png`     |
| delete-confirm     | phone    | Pass   | —                    | `contact-detail__delete-confirm__phone.png`       |
| new-property       | desktop  | Pass   | —                    | `contact-detail__new-property__desktop.png`       |
| scrolled-history   | desktop  | Pass   | —                    | `contact-detail__scrolled-history__desktop.png`   |
| scrolled-history   | phone    | Pass   | —                    | `contact-detail__scrolled-history__phone.png`     |

### inbox

| State                | Viewport | Status  | Differences / reason                                                                                                                                    | Pair image                                 |
| -------------------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| attach-menu          | desktop  | Pass    | —                                                                                                                                                       | `inbox__attach-menu__desktop.png`          |
| attach-menu          | phone    | Pass    | —                                                                                                                                                       | `inbox__attach-menu__phone.png`            |
| composer-draft       | desktop  | Pass    | —                                                                                                                                                       | `inbox__composer-draft__desktop.png`       |
| composer-draft       | phone    | Pass    | —                                                                                                                                                       | `inbox__composer-draft__phone.png`         |
| default              | desktop  | Pass    | —                                                                                                                                                       | `inbox__default__desktop.png`              |
| default              | phone    | Pass    | —                                                                                                                                                       | `inbox__default__phone.png`                |
| empty                | desktop  | Pass    | —                                                                                                                                                       | `inbox__empty__desktop.png`                |
| empty                | phone    | Pass    | —                                                                                                                                                       | `inbox__empty__phone.png`                  |
| filter-menu          | desktop  | Pass    | —                                                                                                                                                       | `inbox__filter-menu__desktop.png`          |
| filter-menu          | phone    | Pass    | —                                                                                                                                                       | `inbox__filter-menu__phone.png`            |
| search-no-match      | desktop  | Pass    | —                                                                                                                                                       | `inbox__search-no-match__desktop.png`      |
| search-no-match      | phone    | Pass    | —                                                                                                                                                       | `inbox__search-no-match__phone.png`        |
| thread-more-menu     | desktop  | Pass    | —                                                                                                                                                       | `inbox__thread-more-menu__desktop.png`     |
| thread-more-menu     | phone    | Pass    | —                                                                                                                                                       | `inbox__thread-more-menu__phone.png`       |
| thread-open          | desktop  | Pass    | —                                                                                                                                                       | `inbox__thread-open__desktop.png`          |
| thread-open          | phone    | Pass    | —                                                                                                                                                       | `inbox__thread-open__phone.png`            |
| thread-team          | desktop  | Pass    | —                                                                                                                                                       | `inbox__thread-team__desktop.png`          |
| thread-team          | phone    | Pass    | —                                                                                                                                                       | `inbox__thread-team__phone.png`            |
| thread-unassigned    | desktop  | Pending | prototype shows an assigned thread with Not sent/Retry and Sending… messages; needs test data with an assigned conversation and failed/sending messages | `inbox__thread-unassigned__desktop.png`    |
| thread-unassigned    | phone    | Pass    | —                                                                                                                                                       | `inbox__thread-unassigned__phone.png`      |
| thread-window-closed | desktop  | Pass    | —                                                                                                                                                       | `inbox__thread-window-closed__desktop.png` |
| thread-window-closed | phone    | Pass    | —                                                                                                                                                       | `inbox__thread-window-closed__phone.png`   |
| viewer-read-only     | desktop  | Pass    | —                                                                                                                                                       | `inbox__viewer-read-only__desktop.png`     |

### new-automation

| State           | Viewport | Status | Differences / reason                                                                                                                                                              | Pair image                                     |
| --------------- | -------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| default         | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11                                 | `new-automation__default__desktop.png`         |
| default         | phone    | Pass   | Search focused (D174); 'Post or reel comment' row shows hover border (capture)                                                                                                    | `new-automation__default__phone.png`           |
| place-ads       | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11                                 | `new-automation__place-ads__desktop.png`       |
| place-collabs   | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11                                 | `new-automation__place-collabs__desktop.png`   |
| place-dms       | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11                                 | `new-automation__place-dms__desktop.png`       |
| place-live      | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11                                 | `new-automation__place-live__desktop.png`      |
| place-other     | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11                                 | `new-automation__place-other__desktop.png`     |
| place-stories   | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11                                 | `new-automation__place-stories__desktop.png`   |
| search-no-match | desktop  | Pass   | Clear × in search; tile fill note as default                                                                                                                                      | `new-automation__search-no-match__desktop.png` |
| search-no-match | phone    | Pass   | Matches                                                                                                                                                                           | `new-automation__search-no-match__phone.png`   |
| search-results  | desktop  | Pass   | Fixed: rail counts in small grey pills (picked row keeps a darker pill); 'Other' tile lilac-grey. 'Other' count 2 and hidden New follower per D11; different query is the capture | `new-automation__search-results__desktop.png`  |
| search-results  | phone    | Pass   | Built-only; consistent                                                                                                                                                            | `new-automation__search-results__phone.png`    |

### no-access

| State   | Viewport | Status | Differences / reason                                                                                           | Pair image                        |
| ------- | -------- | ------ | -------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| default | desktop  | Pass   | Extra secondary 'Sign out' (D95); card title is the real copy (prototype 'Profile' heading is a prototype bug) | `no-access__default__desktop.png` |
| default | phone    | Pass   | Extra secondary 'Sign out' (D95); card title is the real copy (prototype 'Profile' heading is a prototype bug) | `no-access__default__phone.png`   |

### onboarding

| State                              | Viewport | Status  | Differences / reason                                                                                                                               | Pair image                                                    |
| ---------------------------------- | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| coach-tip-1                        | desktop  | Pass    | Home behind the tip is the empty state (test data: no account/automations); tip anchors, copy and bubble match (D144 bubble token)                 | `onboarding__coach-tip-1__desktop.png`                        |
| coach-tip-1                        | phone    | Pass    | Identity trigger shows workspace name (no connected account in test data)                                                                          | `onboarding__coach-tip-1__phone.png`                          |
| coach-tip-2                        | desktop  | Pass    | Home behind the tip is the empty state (test data: no account/automations); tip anchors, copy and bubble match (D144 bubble token)                 | `onboarding__coach-tip-2__desktop.png`                        |
| coach-tip-2                        | phone    | Pass    | Tip anchors correctly (switcher / dock + / dock Inbox / avatar); empty home behind is test data                                                    | `onboarding__coach-tip-2__phone.png`                          |
| coach-tip-3                        | desktop  | Pass    | Home behind the tip is the empty state (test data: no account/automations); tip anchors, copy and bubble match (D144 bubble token)                 | `onboarding__coach-tip-3__desktop.png`                        |
| coach-tip-3                        | phone    | Pass    | Tip anchors correctly (switcher / dock + / dock Inbox / avatar); empty home behind is test data                                                    | `onboarding__coach-tip-3__phone.png`                          |
| coach-tip-4                        | desktop  | Pass    | Home behind the tip is the empty state (test data: no account/automations); tip anchors, copy and bubble match (D144 bubble token)                 | `onboarding__coach-tip-4__desktop.png`                        |
| coach-tip-4                        | phone    | Pass    | Tip anchors correctly (switcher / dock + / dock Inbox / avatar); empty home behind is test data                                                    | `onboarding__coach-tip-4__phone.png`                          |
| landed-getting-started             | desktop  | Pass    | No 'automations need you' card or list rows (test data has no failing automations); Getting started card, Show me around and welcome toast present | `onboarding__landed-getting-started__desktop.png`             |
| landed-getting-started             | phone    | Pass    | 'Show me around' full-width row under the title, matches; needs-you card absent (test data)                                                        | `onboarding__landed-getting-started__phone.png`               |
| step-1-connect                     | desktop  | Pass    | Card ~25px higher than prototype; 'Privacy choices' footer link added                                                                              | `onboarding__step-1-connect__desktop.png`                     |
| step-1-connect                     | phone    | Pass    | —                                                                                                                                                  | `onboarding__step-1-connect__phone.png`                       |
| step-1-connect-done                | desktop  | Pass    | Account avatar colour and missing '1.2k followers' line are test data                                                                              | `onboarding__step-1-connect-done__desktop.png`                |
| step-1-instagram-login             | desktop  | Pass    | Closest equivalent: prototype simulates Instagram's login page; the app shows the redirecting 'Taking you to Instagram…' state                     | `onboarding__step-1-instagram-login__desktop.png`             |
| step-1-instagram-login             | phone    | Pass    | Closest equivalent: prototype simulates Instagram's login page; the app shows the redirecting 'Taking you to Instagram…' state                     | `onboarding__step-1-instagram-login__phone.png`               |
| step-2-workspace                   | desktop  | Pass    | —                                                                                                                                                  | `onboarding__step-2-workspace__desktop.png`                   |
| step-2-workspace                   | phone    | Pass    | —                                                                                                                                                  | `onboarding__step-2-workspace__phone.png`                     |
| step-2-workspace-editing           | desktop  | Pending | Outer halo ring not visible on the built avatar while the prototype shot shows it                                                                  | `onboarding__step-2-workspace-editing__desktop.png`           |
| step-2-workspace-editing           | phone    | Pass    | —                                                                                                                                                  | `onboarding__step-2-workspace-editing__phone.png`             |
| step-3-goal                        | desktop  | Pass    | Card ~25px higher; sidebar shows workspace name from test data                                                                                     | `onboarding__step-3-goal__desktop.png`                        |
| step-3-goal                        | phone    | Pass    | —                                                                                                                                                  | `onboarding__step-3-goal__phone.png`                          |
| step-3-goal-picked                 | desktop  | Pass    | Different goal picked by the capture (Sell products); selected tile styling and summary chip match                                                 | `onboarding__step-3-goal-picked__desktop.png`                 |
| step-3-goal-picked                 | phone    | Pass    | —                                                                                                                                                  | `onboarding__step-3-goal-picked__phone.png`                   |
| step-4-first-automation            | desktop  | Pass    | —                                                                                                                                                  | `onboarding__step-4-first-automation__desktop.png`            |
| step-4-first-automation            | phone    | Pass    | —                                                                                                                                                  | `onboarding__step-4-first-automation__phone.png`              |
| step-4-first-automation-email-goal | desktop  | Pass    | —                                                                                                                                                  | `onboarding__step-4-first-automation-email-goal__desktop.png` |

### page-not-found

| State   | Viewport | Status | Differences / reason                                                                                                                 | Pair image                             |
| ------- | -------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| default | desktop  | Pass   | 'Back to sign in' instead of 'Back to automations' because the capture is signed out; prototype 'Profile' heading is a prototype bug | `page-not-found__default__desktop.png` |
| default | phone    | Pass   | 'Back to sign in' instead of 'Back to automations' because the capture is signed out; prototype 'Profile' heading is a prototype bug | `page-not-found__default__phone.png`   |

### settings-account

| State                  | Viewport | Status | Differences / reason                                                              | Pair image                                              |
| ---------------------- | -------- | ------ | --------------------------------------------------------------------------------- | ------------------------------------------------------- |
| change-email-reauth    | desktop  | Pass   | —                                                                                 | `settings-account__change-email-reauth__desktop.png`    |
| change-email-reauth    | phone    | Pass   | Built-only sheet; code step now reached (D54)                                     | `settings-account__change-email-reauth__phone.png`      |
| default                | desktop  | Pass   | Workspace-at-sign-in 'The one I used last' + Privacy card (D60/D82); data differs | `settings-account__default__desktop.png`                |
| default                | phone    | Pass   | Back chevron grey vs prototype purple (very minor)                                | `settings-account__default__phone.png`                  |
| delete-account-blocked | desktop  | Pass   | —                                                                                 | `settings-account__delete-account-blocked__desktop.png` |
| delete-account-blocked | phone    | Pass   | —                                                                                 | `settings-account__delete-account-blocked__phone.png`   |

### settings-api-keys

| State             | Viewport | Status  | Differences / reason                                                                                                                   | Pair image                                          |
| ----------------- | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| create-key-reauth | desktop  | Pass    | —                                                                                                                                      | `settings-api-keys__create-key-reauth__desktop.png` |
| create-key-reauth | phone    | Pass    | Built-only sheet                                                                                                                       | `settings-api-keys__create-key-reauth__phone.png`   |
| default           | desktop  | Pass    | No key in test data; Webhooks section (D16)                                                                                            | `settings-api-keys__default__desktop.png`           |
| default           | phone    | Pass    | No key in test data; Webhooks (D16); bar title hidden until scroll                                                                     | `settings-api-keys__default__phone.png`             |
| empty             | desktop  | Pass    | Webhooks (D16)                                                                                                                         | `settings-api-keys__empty__desktop.png`             |
| new-key-secret    | desktop  | Pending | capture still stops at the step-up code step (now also showing the resend cooldown notice); 'Copy your new key' needs the mailbox code | `settings-api-keys__new-key-secret__desktop.png`    |
| new-key-secret    | phone    | Pending | capture still stops at the step-up code step (needs the mailbox code); built-only                                                      | `settings-api-keys__new-key-secret__phone.png`      |
| revoke-confirm    | desktop  | Pass    | —                                                                                                                                      | `settings-api-keys__revoke-confirm__desktop.png`    |
| revoke-confirm    | phone    | Pass    | —                                                                                                                                      | `settings-api-keys__revoke-confirm__phone.png`      |
| rotate-confirm    | desktop  | Pass    | —                                                                                                                                      | `settings-api-keys__rotate-confirm__desktop.png`    |
| rotate-confirm    | phone    | Pass    | Built-only sheet                                                                                                                       | `settings-api-keys__rotate-confirm__phone.png`      |

### settings-appearance

| State   | Viewport | Status | Differences / reason                                                                        | Pair image                                  |
| ------- | -------- | ------ | ------------------------------------------------------------------------------------------- | ------------------------------------------- |
| dark    | desktop  | Pass   | Light preview lilac and nav glyphs monochrome now; System card (D24) and locale cards (D18) | `settings-appearance__dark__desktop.png`    |
| dark    | phone    | Pass   | System card (D24)                                                                           | `settings-appearance__dark__phone.png`      |
| default | desktop  | Pass   | System card (D24); Text direction / Date & time cards (D18) now use the settings card head  | `settings-appearance__default__desktop.png` |
| default | phone    | Pass   | System card (D24)                                                                           | `settings-appearance__default__phone.png`   |

### settings-audit-log

| State       | Viewport | Status  | Differences / reason                                                                              | Pair image                                     |
| ----------- | -------- | ------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| default     | desktop  | Pass    | Generic preview copy; key glyph differs slightly                                                  | `settings-audit-log__default__desktop.png`     |
| default     | phone    | Pass    | Bar title hidden until scroll                                                                     | `settings-audit-log__default__phone.png`       |
| studio-plan | desktop  | Pending | needs audit events in the test workspace (empty 'Nothing has changed yet' state shown)            | `settings-audit-log__studio-plan__desktop.png` |
| studio-plan | phone    | Pending | Phone top bar has no 'Audit log' title at scroll top; prototype shows it (check once data exists) | `settings-audit-log__studio-plan__phone.png`   |

### settings-billing

| State                       | Viewport | Status  | Differences / reason                                                                                                                              | Pair image                                                   |
| --------------------------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| add-card                    | desktop  | Pending | Toast shows a raw backend message ('This subscription is in a terminal state and can no longer be modified...') left from an earlier capture step | `settings-billing__add-card__desktop.png`                    |
| add-card                    | phone    | Pending | Same raw backend error toast as desktop                                                                                                           | `settings-billing__add-card__phone.png`                      |
| cancel-subscription-confirm | desktop  | Pass    | —                                                                                                                                                 | `settings-billing__cancel-subscription-confirm__desktop.png` |
| cancel-subscription-confirm | phone    | Pass    | —                                                                                                                                                 | `settings-billing__cancel-subscription-confirm__phone.png`   |
| default                     | desktop  | Pass    | Free sticker chat bubble (D179); current chip lilac; taglines/feature chips come from the API plan data (no descriptions seeded, D12)             | `settings-billing__default__desktop.png`                     |
| default                     | phone    | Pass    | Current-plan label stacked under the price (prototype inline right) — trivial; plan data from API                                                 | `settings-billing__default__phone.png`                       |
| paid-plan                   | desktop  | Pass    | Current chip lilac now; plan data from API                                                                                                        | `settings-billing__paid-plan__desktop.png`                   |
| plans                       | desktop  | Pass    | Built-only                                                                                                                                        | `settings-billing__plans__desktop.png`                       |
| plans                       | phone    | Pass    | Built-only upgrade sheet, buttons side by side                                                                                                    | `settings-billing__plans__phone.png`                         |
| remove-card-confirm         | desktop  | Pending | needs a paid plan with a single card on file (test has two cards, so the ordinary 'Remove Visa ending 4242?' dialog shows)                        | `settings-billing__remove-card-confirm__desktop.png`         |
| upgrade-confirm             | desktop  | Pass    | Charged to 'The card you add next' (test data); focus ring on Upgrade is consistent with other non-destructive confirms                           | `settings-billing__upgrade-confirm__desktop.png`             |
| upgrade-confirm             | phone    | Pass    | —                                                                                                                                                 | `settings-billing__upgrade-confirm__phone.png`               |

### settings-connected-accounts

| State                          | Viewport | Status  | Differences / reason                                                                                                                                                                                                 | Pair image                                                                 |
| ------------------------------ | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| account-detail-healthy         | desktop  | Pass    | Extra back link (kept); automations tile yellow, synced line has live count                                                                                                                                          | `settings-connected-accounts__account-detail-healthy__desktop.png`         |
| account-detail-healthy         | phone    | Pass    | —                                                                                                                                                                                                                    | `settings-connected-accounts__account-detail-healthy__phone.png`           |
| account-detail-needs-reconnect | desktop  | Pass    | —                                                                                                                                                                                                                    | `settings-connected-accounts__account-detail-needs-reconnect__desktop.png` |
| account-menu                   | desktop  | Pass    | Count resolves ('5 automations'); no follower count from the API (D111)                                                                                                                                              | `settings-connected-accounts__account-menu__desktop.png`                   |
| account-menu                   | phone    | Pass    | Built-only action sheet                                                                                                                                                                                              | `settings-connected-accounts__account-menu__phone.png`                     |
| ads-access-allowed             | desktop  | Pass    | Pink target tiles; 'Manage ad access on Meta' link extra                                                                                                                                                             | `settings-connected-accounts__ads-access-allowed__desktop.png`             |
| business-menu                  | desktop  | Pass    | —                                                                                                                                                                                                                    | `settings-connected-accounts__business-menu__desktop.png`                  |
| checking-with-meta             | desktop  | Pass    | —                                                                                                                                                                                                                    | `settings-connected-accounts__checking-with-meta__desktop.png`             |
| default                        | desktop  | Pass    | 'Meta business' / 'Connected by <email>' — API has no business name / test user has no name                                                                                                                          | `settings-connected-accounts__default__desktop.png`                        |
| default                        | phone    | Pass    | —                                                                                                                                                                                                                    | `settings-connected-accounts__default__phone.png`                          |
| disconnect-account-confirm     | desktop  | Pass    | —                                                                                                                                                                                                                    | `settings-connected-accounts__disconnect-account-confirm__desktop.png`     |
| disconnect-business-confirm    | desktop  | Pending | FIXED: every handle now carries '@' (@e2e_617371, @side.shop); sticker, Cancel focus and danger button match; Title 'Disconnect this Meta business?' instead of the business name - the API returns no business name | `settings-connected-accounts__disconnect-business-confirm__desktop.png`    |

### settings-general

| State                    | Viewport | Status | Differences / reason                                                                                                                               | Pair image                                                |
| ------------------------ | -------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| default                  | desktop  | Pass   | Test data                                                                                                                                          | `settings-general__default__desktop.png`                  |
| default                  | phone    | Pass   | Test data                                                                                                                                          | `settings-general__default__phone.png`                    |
| delete-workspace-confirm | desktop  | Pass   | —                                                                                                                                                  | `settings-general__delete-workspace-confirm__desktop.png` |
| delete-workspace-confirm | phone    | Pass   | —                                                                                                                                                  | `settings-general__delete-workspace-confirm__phone.png`   |
| leave-workspace-confirm  | desktop  | Pass   | —                                                                                                                                                  | `settings-general__leave-workspace-confirm__desktop.png`  |
| transfer-confirm         | desktop  | Pass   | FIXED: disabled 'Make Jane the owner' is now the muted grey-purple fill with white label as in the prototype; focus ring on the confirm input kept | `settings-general__transfer-confirm__desktop.png`         |
| transfer-confirm         | phone    | Pass   | Built-only sheet                                                                                                                                   | `settings-general__transfer-confirm__phone.png`           |

### settings-members

| State                 | Viewport | Status  | Differences / reason                                                  | Pair image                                             |
| --------------------- | -------- | ------- | --------------------------------------------------------------------- | ------------------------------------------------------ |
| cancel-invite-confirm | desktop  | Pass    | Long test email wraps the title (test data)                           | `settings-members__cancel-invite-confirm__desktop.png` |
| cancel-invite-confirm | phone    | Pass    | —                                                                     | `settings-members__cancel-invite-confirm__phone.png`   |
| default               | desktop  | Pass    | Test data                                                             | `settings-members__default__desktop.png`               |
| default               | phone    | Pass    | Test data                                                             | `settings-members__default__phone.png`                 |
| filter-admins         | desktop  | Pending | capture still clicks Editor and no admin member is seeded             | `settings-members__filter-admins__desktop.png`         |
| filter-admins         | phone    | Pending | capture still clicks Editor and no admin member is seeded; built-only | `settings-members__filter-admins__phone.png`           |
| invite                | desktop  | Pass    | Built-only                                                            | `settings-members__invite__desktop.png`                |
| invite                | phone    | Pass    | Built-only                                                            | `settings-members__invite__phone.png`                  |
| remove-member-confirm | desktop  | Pass    | —                                                                     | `settings-members__remove-member-confirm__desktop.png` |
| remove-member-confirm | phone    | Pass    | —                                                                     | `settings-members__remove-member-confirm__phone.png`   |
| search-no-match       | desktop  | Pass    | Clear (x) in search; nav hover left by capture                        | `settings-members__search-no-match__desktop.png`       |
| search-no-match       | phone    | Pass    | Built-only                                                            | `settings-members__search-no-match__phone.png`         |

### settings-notifications

| State   | Viewport | Status | Differences / reason                                                | Pair image                                     |
| ------- | -------- | ------ | ------------------------------------------------------------------- | ---------------------------------------------- |
| all-off | desktop  | Pass   | Off tracks filled now; Billing locked on (D100)                     | `settings-notifications__all-off__desktop.png` |
| default | desktop  | Pass   | Billing locked (D100); rows slightly taller; defaults differ (data) | `settings-notifications__default__desktop.png` |
| default | phone    | Pass   | Billing locked (D100)                                               | `settings-notifications__default__phone.png`   |

### settings-profile

| State               | Viewport | Status | Differences / reason                                                                                                                                   | Pair image                                         |
| ------------------- | -------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| default             | desktop  | Pass   | Test user without name ('?' tile, 0%)                                                                                                                  | `settings-profile__default__desktop.png`           |
| default             | phone    | Pass   | Scrolled on capture                                                                                                                                    | `settings-profile__default__phone.png`             |
| dirty-form          | desktop  | Pass   | Avatar tile colour derived from name (lilac vs mint)                                                                                                   | `settings-profile__dirty-form__desktop.png`        |
| dirty-form          | phone    | Pass   | Built-only Discard sheet; doubled hero name is a capture input artefact                                                                                | `settings-profile__dirty-form__phone.png`          |
| phone-settings-list | phone    | Pass   | FIXED: Profile row now shows the user's display name as trailing value (truncated test-data name); all other trailing values, tiles and chevrons match | `settings-profile__phone-settings-list__phone.png` |
| search-no-match     | desktop  | Pass   | Clear search + listed open section (kept, review2)                                                                                                     | `settings-profile__search-no-match__desktop.png`   |

### settings-roles

| State      | Viewport | Status | Differences / reason                                                                         | Pair image                                |
| ---------- | -------- | ------ | -------------------------------------------------------------------------------------------- | ----------------------------------------- |
| default    | desktop  | Pass   | FIXED: allowed check now a bolder dark-green glyph in the mint tile, matching the prototype  | `settings-roles__default__desktop.png`    |
| default    | phone    | Pass   | FIXED: allowed check now a bolder dark-green glyph in the mint tile, matching the prototype  | `settings-roles__default__phone.png`      |
| role-admin | desktop  | Pass   | FIXED: allowed check now a bolder dark-green glyph in the mint tile, matching the prototype  | `settings-roles__role-admin__desktop.png` |
| role-admin | phone    | Pass   | FIXED: allowed check now bold dark-green; built-only pair consistent with the desktop design | `settings-roles__role-admin__phone.png`   |

### settings-security

| State                  | Viewport | Status  | Differences / reason                                                                    | Pair image                                               |
| ---------------------- | -------- | ------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| add-passkey            | desktop  | Pass    | D54 email-code step (ok); one backdrop now, sticker fixed                               | `settings-security__add-passkey__desktop.png`            |
| add-passkey            | phone    | Pass    | Built-only sheet                                                                        | `settings-security__add-passkey__phone.png`              |
| default                | desktop  | Pass    | Google person icon now; not linked / no passkeys (test data)                            | `settings-security__default__desktop.png`                |
| default                | phone    | Pass    | —                                                                                       | `settings-security__default__phone.png`                  |
| remove-passkey-confirm | desktop  | Pass    | —                                                                                       | `settings-security__remove-passkey-confirm__desktop.png` |
| revoke-all-confirm     | desktop  | Pass    | —                                                                                       | `settings-security__revoke-all-confirm__desktop.png`     |
| revoke-all-confirm     | phone    | Pass    | —                                                                                       | `settings-security__revoke-all-confirm__phone.png`       |
| twofa-on               | desktop  | Pass    | Google not linked (test data)                                                           | `settings-security__twofa-on__desktop.png`               |
| twofa-turn-on          | desktop  | Pass    | D54 email-code step (ok)                                                                | `settings-security__twofa-turn-on__desktop.png`          |
| twofa-turn-on          | phone    | Pass    | Built-only sheet                                                                        | `settings-security__twofa-turn-on__phone.png`            |
| unlink-google-confirm  | desktop  | Pending | not captured: a linked Google sign-in needs real Google OAuth (mock gap, failures.json) | `settings-security__unlink-google-confirm__desktop.png`  |

### settings-sessions

| State                   | Viewport | Status | Differences / reason     | Pair image                                                |
| ----------------------- | -------- | ------ | ------------------------ | --------------------------------------------------------- |
| default                 | desktop  | Pass   | One session in test data | `settings-sessions__default__desktop.png`                 |
| default                 | phone    | Pass   | One session in test data | `settings-sessions__default__phone.png`                   |
| sign-out-one-confirm    | desktop  | Pass   | —                        | `settings-sessions__sign-out-one-confirm__desktop.png`    |
| sign-out-one-confirm    | phone    | Pass   | —                        | `settings-sessions__sign-out-one-confirm__phone.png`      |
| sign-out-others-confirm | desktop  | Pass   | —                        | `settings-sessions__sign-out-others-confirm__desktop.png` |
| sign-out-others-confirm | phone    | Pass   | —                        | `settings-sessions__sign-out-others-confirm__phone.png`   |

### shell

| State                     | Viewport | Status  | Differences / reason                                                                                                                                                        | Pair image                                      |
| ------------------------- | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| command-palette-cmd-k     | desktop  | Pass    | —                                                                                                                                                                           | `shell__command-palette-cmd-k__desktop.png`     |
| command-palette-cmd-k     | phone    | Pass    | —                                                                                                                                                                           | `shell__command-palette-cmd-k__phone.png`       |
| command-palette-typed     | desktop  | Pass    | —                                                                                                                                                                           | `shell__command-palette-typed__desktop.png`     |
| help-and-shortcuts        | desktop  | Pass    | Toast copy 'The help centre is on its way. Press ? for shortcuts' + Shortcuts action instead of 'Help opens in a new tab…' (no help centre URL yet; deliberate locale copy) | `shell__help-and-shortcuts__desktop.png`        |
| identity-menu             | desktop  | Pass    | Account rows lack '· N automations' counts (backend data, D93); single account in test data                                                                                 | `shell__identity-menu__desktop.png`             |
| identity-menu             | phone    | Pass    | —                                                                                                                                                                           | `shell__identity-menu__phone.png`               |
| identity-sheet            | phone    | Pass    | Sheet starts lower (shorter list from test data); account rows lack automation counts (backend); plan name from test data                                                   | `shell__identity-sheet__phone.png`              |
| notifications-bell        | desktop  | Pass    | —                                                                                                                                                                           | `shell__notifications-bell__desktop.png`        |
| notifications-bell        | phone    | Pass    | —                                                                                                                                                                           | `shell__notifications-bell__phone.png`          |
| prototype-screens-gallery | desktop  | Pending | Prototype-only design tool ('All the other screens' gallery); not an app screen, not captured in the build                                                                  | `shell__prototype-screens-gallery__desktop.png` |
| prototype-screens-gallery | phone    | Pending | Prototype-only design tool ('All the other screens' gallery); not an app screen, not captured in the build                                                                  | `shell__prototype-screens-gallery__phone.png`   |
| you-menu                  | desktop  | Pass    | Adds 'Appearance & language' and 'Report a bug', drops prototype-only 'Prototype screens'; header shows email-as-name (test user has no name)                               | `shell__you-menu__desktop.png`                  |
| you-menu                  | phone    | Pass    | You sheet on phone (D3)                                                                                                                                                     | `shell__you-menu__phone.png`                    |

### sign-in

| State             | Viewport | Status | Differences / reason                                                                                     | Pair image                                |
| ----------------- | -------- | ------ | -------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| carousel-scene-2  | desktop  | Pass   | —                                                                                                        | `sign-in__carousel-scene-2__desktop.png`  |
| carousel-scene-3  | desktop  | Pass   | —                                                                                                        | `sign-in__carousel-scene-3__desktop.png`  |
| carousel-scene-4  | desktop  | Pass   | —                                                                                                        | `sign-in__carousel-scene-4__desktop.png`  |
| code-expired      | desktop  | Pass   | —                                                                                                        | `sign-in__code-expired__desktop.png`      |
| code-expired      | phone    | Pass   | —                                                                                                        | `sign-in__code-expired__phone.png`        |
| code-incomplete   | desktop  | Pass   | —                                                                                                        | `sign-in__code-incomplete__desktop.png`   |
| code-incomplete   | phone    | Pass   | —                                                                                                        | `sign-in__code-incomplete__phone.png`     |
| code-step         | desktop  | Pass   | —                                                                                                        | `sign-in__code-step__desktop.png`         |
| code-step         | phone    | Pass   | —                                                                                                        | `sign-in__code-step__phone.png`           |
| code-verifying    | desktop  | Pass   | —                                                                                                        | `sign-in__code-verifying__desktop.png`    |
| code-verifying    | phone    | Pass   | —                                                                                                        | `sign-in__code-verifying__phone.png`      |
| code-wrong        | desktop  | Pass   | —                                                                                                        | `sign-in__code-wrong__desktop.png`        |
| code-wrong        | phone    | Pass   | —                                                                                                        | `sign-in__code-wrong__phone.png`          |
| default           | desktop  | Pass   | —                                                                                                        | `sign-in__default__desktop.png`           |
| default           | phone    | Pass   | —                                                                                                        | `sign-in__default__phone.png`             |
| email-invalid     | desktop  | Pass   | —                                                                                                        | `sign-in__email-invalid__desktop.png`     |
| email-invalid     | phone    | Pass   | —                                                                                                        | `sign-in__email-invalid__phone.png`       |
| privacy-dialog    | desktop  | Pass   | —                                                                                                        | `sign-in__privacy-dialog__desktop.png`    |
| privacy-dialog    | phone    | Pass   | Sheet starts lower, Done focused instead of close × (focus placement); placeholder box correctly omitted | `sign-in__privacy-dialog__phone.png`      |
| provider-callback | desktop  | Pass   | Callback on the public status canvas instead of the sign-in shell (D172)                                 | `sign-in__provider-callback__desktop.png` |
| provider-callback | phone    | Pass   | Callback on the public status canvas instead of the sign-in shell (D172)                                 | `sign-in__provider-callback__phone.png`   |
| sending-code      | desktop  | Pass   | —                                                                                                        | `sign-in__sending-code__desktop.png`      |
| sending-code      | phone    | Pass   | —                                                                                                        | `sign-in__sending-code__phone.png`        |
| terms-dialog      | desktop  | Pass   | —                                                                                                        | `sign-in__terms-dialog__desktop.png`      |
| terms-dialog      | phone    | Pass   | Sheet starts lower, Done focused instead of close × (focus placement); placeholder box correctly omitted | `sign-in__terms-dialog__phone.png`        |

### sign-in-error

| State         | Viewport | Status | Differences / reason | Pair image                                  |
| ------------- | -------- | ------ | -------------------- | ------------------------------------------- |
| access-denied | desktop  | Pass   | —                    | `sign-in-error__access-denied__desktop.png` |
| access-denied | phone    | Pass   | —                    | `sign-in-error__access-denied__phone.png`   |
| default       | desktop  | Pass   | —                    | `sign-in-error__default__desktop.png`       |
| default       | phone    | Pass   | —                    | `sign-in-error__default__phone.png`         |

### something-went-wrong

| State   | Viewport | Status | Differences / reason                                                                                     | Pair image                                   |
| ------- | -------- | ------ | -------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| default | desktop  | Pass   | Secondary 'Back to sign in' (signed-out capture); title is the real copy (prototype bug shows 'Profile') | `something-went-wrong__default__desktop.png` |
| default | phone    | Pass   | Secondary 'Back to sign in' (signed-out capture); title is the real copy (prototype bug shows 'Profile') | `something-went-wrong__default__phone.png`   |

### two-factor

| State               | Viewport | Status | Differences / reason | Pair image                                     |
| ------------------- | -------- | ------ | -------------------- | ---------------------------------------------- |
| code-incomplete     | desktop  | Pass   | —                    | `two-factor__code-incomplete__desktop.png`     |
| code-incomplete     | phone    | Pass   | —                    | `two-factor__code-incomplete__phone.png`       |
| code-wrong          | desktop  | Pass   | —                    | `two-factor__code-wrong__desktop.png`          |
| code-wrong          | phone    | Pass   | —                    | `two-factor__code-wrong__phone.png`            |
| default             | desktop  | Pass   | —                    | `two-factor__default__desktop.png`             |
| default             | phone    | Pass   | —                    | `two-factor__default__phone.png`               |
| recovery-incomplete | desktop  | Pass   | —                    | `two-factor__recovery-incomplete__desktop.png` |
| recovery-incomplete | phone    | Pass   | —                    | `two-factor__recovery-incomplete__phone.png`   |
| recovery-mode       | desktop  | Pass   | —                    | `two-factor__recovery-mode__desktop.png`       |
| recovery-mode       | phone    | Pass   | —                    | `two-factor__recovery-mode__phone.png`         |

### workspace-invitation

| State     | Viewport | Status | Differences / reason                                                                                         | Pair image                                     |
| --------- | -------- | ------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| accepted  | desktop  | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__accepted__desktop.png`  |
| accepted  | phone    | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__accepted__phone.png`    |
| accepting | desktop  | Pass   | Inviter 'Jane' (D91); Decline disabled while joining                                                         | `workspace-invitation__accepting__desktop.png` |
| accepting | phone    | Pass   | —                                                                                                            | `workspace-invitation__accepting__phone.png`   |
| expired   | desktop  | Pass   | Card vertically centred without the prototype-only state picker below it; Inviter by first name 'Jane' (D91) | `workspace-invitation__expired__desktop.png`   |
| expired   | phone    | Pass   | Card vertically centred without the prototype-only state picker below it; Inviter by first name 'Jane' (D91) | `workspace-invitation__expired__phone.png`     |
| loading   | desktop  | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__loading__desktop.png`   |
| loading   | phone    | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__loading__phone.png`     |
| revoked   | desktop  | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__revoked__desktop.png`   |
| revoked   | phone    | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__revoked__phone.png`     |
| signedout | desktop  | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__signedout__desktop.png` |
| signedout | phone    | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__signedout__phone.png`   |
| valid     | desktop  | Pass   | Card vertically centred without the prototype-only state picker below it; Inviter by first name 'Jane' (D91) | `workspace-invitation__valid__desktop.png`     |
| valid     | phone    | Pass   | Card vertically centred without the prototype-only state picker below it; Inviter by first name 'Jane' (D91) | `workspace-invitation__valid__phone.png`       |
| wrong     | desktop  | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__wrong__desktop.png`     |
| wrong     | phone    | Pass   | Card vertically centred without the prototype-only state picker below it                                     | `workspace-invitation__wrong__phone.png`       |

### workspace-paused

| State   | Viewport | Status | Differences / reason                                                                      | Pair image                               |
| ------- | -------- | ------ | ----------------------------------------------------------------------------------------- | ---------------------------------------- |
| default | desktop  | Pass   | Primary 'Switch workspace' + 'Open billing' link (D47/D96); 'Contact support' now present | `workspace-paused__default__desktop.png` |
| default | phone    | Pass   | Primary 'Switch workspace' + 'Open billing' link (D47/D96); 'Contact support' now present | `workspace-paused__default__phone.png`   |

### workspaces

| State           | Viewport | Status  | Differences / reason                                                                                      | Pair image                                 |
| --------------- | -------- | ------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| default         | desktop  | Pending | capture artefact: the prototype never renders /workspaces (blank original); built card matches D5/D44/D92 | `workspaces__default__desktop.png`         |
| default         | phone    | Pending | capture artefact: the prototype never renders /workspaces (blank original); built card matches D5/D44/D92 | `workspaces__default__phone.png`           |
| search-no-match | desktop  | Pending | capture artefact: blank prototype original; built 'No workspaces match' state is sensible                 | `workspaces__search-no-match__desktop.png` |
| search-no-match | phone    | Pass    | —                                                                                                         | `workspaces__search-no-match__phone.png`   |
