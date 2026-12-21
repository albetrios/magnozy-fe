# E2E `data-testid` inventory

Living catalog of stable Playwright selectors. **When you add or rename a testid, update this file** (see `agent-os/skills/fe-e2e-testids/SKILL.md`).

**Gate:** `pnpm validate:testids` checks page manifests, forms, and shell surfaces against this contract (not every DOM node).

Convention: `page.getByTestId('…')` in `tests/e2e/`.

---

## Auth (`AuthLayout` + unified form)

| Test ID                                                                      | Element                                                  | File                                              |
| ---------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| `auth-layout`                                                                | Auth shell                                               | `shared/layouts/AuthLayout/AuthLayout.tsx`        |
| `auth-form-container`                                                        | Form column                                              | `shared/layouts/AuthLayout/AuthLayout.shared.tsx` |
| `login-page`                                                                 | Unified auth page root                                   | `pages/login/LoginPage.tsx`                       |
| `auth-form`                                                                  | Unified auth root                                        | `shared/forms/AuthForm/AuthForm.tsx`              |
| `auth-continue-google` / `auth-continue-github`                              | OAuth                                                    | AuthForm                                          |
| `auth-continue-passkey`                                                      | Passkey                                                  | AuthForm                                          |
| `auth-email` / `auth-email-submit` / `auth-email-code` / `auth-email-verify` | Email OTP flow                                           | AuthEmailPanel                                    |
| `auth-email-resend` / `auth-email-resend-countdown` / `auth-email-change`    | Resend link, timer, change email                         | AuthEmailPanel                                    |
| `public-frame-controls`                                                      | Signed-out canvas header: the controls (language, theme) | `shared/layouts/AuthLayout/AuthLayout.tsx`        |

The auth shell (`AuthLayout.tsx`) is the signed-out canvas — built from `PublicFrame`'s parts
(`PublicSkipLink`, `PublicPrivacyChoices`) as two columns from 68.75rem: it keeps `auth-layout`,
`public-frame-controls` and `auth-form-container`, and its logo is `brand-logo`; the form's
column sits beside the sign-in stage (`auth-showcase*`). `PublicLayout`, the
organization picker and the 404 draw `PublicFrame` itself, without the showcase.

**Hybrid helpers:** `tests/utils/e2e-hybrid.ts` — `expectAuthScreenReady`, `expectLoginFormReady`, `fillTestId`, `clickTestId`, label constants.

---

## App shell

| Test ID                                                                              | Element                                                                                                                                             | File                                           |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `mobile-bottom-bar`                                                                  | Phone tab bar — the floating capsule (four pins + "More"); its `nav` carries `data-slot="mobile-nav"`                                               | `AppLayout.shared.tsx (MobileNav)`             |
| `brand-logo`                                                                         | Product mark (+ wordmark in the section bar and on the signed-out canvas)                                                                           | `shared/components/ProductMark/` (`BrandLogo`) |
| `section-chip`                                                                       | Phone header: the current room's name in its tone                                                                                                   | `AppLayout/components/SectionChip/`            |
| `all-sections-trigger`                                                               | Section bar: All sections compass (tinted when the current room is unpinned)                                                                        | `AppLayout/components/AllSections/`            |
| `all-sections`                                                                       | All sections popover (dialog)                                                                                                                       | `AppLayout/components/AllSections/`            |
| `all-sections-sheet`                                                                 | All sections bottom sheet (phone)                                                                                                                   | `AppLayout/components/AllSections/`            |
| `all-sections-<id>`                                                                  | All sections row link per room                                                                                                                      | `AppLayout/components/AllSections/`            |
| `all-sections-pin-<id>`                                                              | Pin / unpin toggle per room                                                                                                                         | `AppLayout/components/AllSections/`            |
| `nav-more`                                                                           | Section bar: "More" for folded pinned tabs                                                                                                          | `AppLayout/components/PinnedTabs/`             |
| `nav-more-option-<id>`                                                               | A folded pinned tab inside "More" (a Picker menu; `nav-more-panel` is the list)                                                                     | `AppLayout/components/PinnedTabs/`             |
| `nav-more-sections`                                                                  | Phone tab bar: "More" (opens All sections)                                                                                                          | `AppLayout.shared.tsx (MobileNav)`             |
| `account-menu`                                                                       | Account menu (section bar)                                                                                                                          | `AppLayout/components/AccountMenu/`            |
| `account-menu-identity`                                                              | Account menu identity block (opens profile)                                                                                                         | `AppLayout/components/AccountMenu/`            |
| `account-menu-theme-<mode>`                                                          | Appearance radio pill (light · dark · system)                                                                                                       | `AppLayout/components/AccountMenu/`            |
| `account-menu-sign-in-workspace`                                                     | Account menu: "Opens at sign-in" row — its submenu chooses the workspace sign-in opens                                                              | `AppLayout/components/AccountMenu/`            |
| `account-menu-sign-in-workspace-automatic` · `account-menu-sign-in-workspace-<slug>` | That submenu's radio items: the workspace used last, or one workspace                                                                               | `AppLayout/components/AccountMenu/`            |
| `account-menu-appearance`                                                            | Account menu: "Appearance & language" row under the pills — opens the Appearance drawer                                                             | `AppLayout/components/AccountMenu/`            |
| `appearance-dialog`                                                                  | The Appearance drawer (the record drawer; title "Appearance", sub line, no footer); the title is `appearance-dialog-title`                          | `shared/components/AppearanceDialog/`          |
| `appearance-close`                                                                   | Appearance drawer: × (floating outside from `md`, inside the header on a phone)                                                                     | AppearanceDialog (`closeTestId`)               |
| `account-menu-notifications`                                                         | Account menu: Notifications row                                                                                                                     | `AppLayout/components/AccountMenu/`            |
| `account-menu-security`                                                              | Account menu: Security row                                                                                                                          | `AppLayout/components/AccountMenu/`            |
| `account-menu-billing`                                                               | Account menu: Billing row                                                                                                                           | `AppLayout/components/AccountMenu/`            |
| `account-menu-devices`                                                               | Account menu: Devices row                                                                                                                           | `AppLayout/components/AccountMenu/`            |
| `account-menu-shortcuts`                                                             | Account menu: Keyboard shortcuts row                                                                                                                | `AppLayout/components/AccountMenu/`            |
| `keyboard-shortcuts-dialog`                                                          | Keyboard shortcuts reference — the record drawer (`?`, Cmd/Ctrl+/, this row, ⌘K); its × is `keyboard-shortcuts-dialog-close`, its title `-title`    | `shared/components/KeyboardShortcutsDialog/`   |
| `plan-access-notice`                                                                 | Plan notice pill (`data-state`: `grace` — the date records turn read-only; `read_only` — records can't be changed). Absent while the plan is active | `AppLayout/components/PlanAccessNotice/`       |
| `plan-access-update-card`                                                            | Plan notice: Update card → `#settings/account/billing` (only for `subscription:manage` in a team workspace)                                         | `AppLayout/components/PlanAccessNotice/`       |
| `upload-tray-status`                                                                 | Upload tray live status (always mounted, visually hidden)                                                                                           | UploadTray                                     |
| `upload-tray-toggle`                                                                 | Upload tray: collapse / expand the file list                                                                                                        | UploadTray                                     |
| `upload-tray-row`                                                                    | One file (`data-status`: queued, uploading, attaching, done, failed)                                                                                | UploadTray                                     |
| `upload-tray-retry`                                                                  | Failed file: Retry (resumes at the step that failed)                                                                                                | UploadTray                                     |
| `upload-tray-remove`                                                                 | Failed file: Remove                                                                                                                                 | UploadTray                                     |
| `user-menu-trigger`                                                                  | Avatar — opens the Account menu                                                                                                                     | `AppLayout/components/AccountMenu/`            |
| `user-menu-settings`                                                                 | Account menu: Settings row                                                                                                                          | `AppLayout/components/AccountMenu/`            |
| `logout-button`                                                                      | Account menu: Log out                                                                                                                               | `AppLayout/components/AccountMenu/`            |
| `organization-switcher-create`                                                       | Create org from switcher                                                                                                                            | OrganizationSwitcher                           |
| `organization-switcher-invitation-<id>`                                              | A pending invitation in the switcher (D84) — opens the picker to answer it                                                                          | OrganizationSwitcher                           |
| `organization-switcher-option-default-<slug>`                                        | The "Default" label on the workspace pinned to open at sign-in                                                                                      | OrganizationSwitcher                           |
| `organization-switcher-invitation-count`                                             | The pending-invitation count on Account menu › Switch workspace                                                                                     | OrganizationSwitcher                           |
| `user-menu-invitation-count`                                                         | The pending-invitation count on the avatar                                                                                                          | `AppLayout/components/AccountMenu/`            |
| `session-signout`                                                                    | "Sign out" on the inactivity warning — revokes server-side                                                                                          | SessionTimeoutDialog                           |
| `session-stay`                                                                       | "Stay signed in" — default focus; restarts the idle clock                                                                                           | SessionTimeoutDialog                           |
| `consent-customize`                                                                  | Customize cookie settings — swaps the card to the categories                                                                                        | ConsentBanner                                  |
| `consent-reject`                                                                     | Reject all cookies (Escape inside the card does the same)                                                                                           | ConsentBanner                                  |
| `consent-accept`                                                                     | Accept all cookies (disabled under Global Privacy Control)                                                                                          | ConsentBanner                                  |
| `consent-save`                                                                       | Save preferences (Customize view)                                                                                                                   | ConsentBanner                                  |
| `consent-option-necessary` · `consent-option-analytics`                              | A category row; its switch is `<row>-switch`                                                                                                        | ConsentCategoryRow                             |
| `consent-policy-link`                                                                | Privacy Policy link (when `VITE_PRIVACY_POLICY_URL` is set)                                                                                         | ConsentBanner                                  |
| `consent-gpc-note`                                                                   | Why Analytics is off — the browser sends Global Privacy Control                                                                                     | ConsentBanner, AccountPrivacyCard              |
| `bug-report-panel`                                                                   | The panel it unfolds into (non-modal popover)                                                                                                       | BugReport                                      |
| `bug-report-description`                                                             | The one textbox — dictation appends here                                                                                                            | BugReport                                      |
| `bug-report-voice`                                                                   | The voice button (only where the browser has speech recognition); `aria-pressed` while listening                                                    | `shared/components/VoiceInputButton/`          |
| `bug-report-voice-status`                                                            | Listening… / Hearing you… / a blocked-microphone or no-speech note (`aria-live`)                                                                    | BugReport                                      |
| `bug-report-interim`                                                                 | Words still being recognised (shimmering, not yet in the textbox)                                                                                   | BugReport                                      |
| `bug-report-send`                                                                    | Send — `POST /users/me/bug-reports`; Ctrl/⌘+Enter does the same                                                                                     | BugReport                                      |
| `bug-report-error`                                                                   | The send failed — the words stay in the textbox                                                                                                     | BugReport                                      |
| `bug-report-sent`                                                                    | The drawn check after a stored report; the panel folds itself away                                                                                  | BugReport                                      |
| `bug-report-close`                                                                   | Close the panel                                                                                                                                     | BugReport                                      |
| `privacy-choices`                                                                    | "Privacy choices" in the signed-out frame's footer — reopens the card                                                                               | PublicFrame                                    |
| `account-privacy`                                                                    | Settings › Account › Privacy card — this browser's cookie settings                                                                                  | AccountPrivacyCard                             |
| `account-privacy-necessary` · `account-privacy-analytics`                            | The Necessary (Required) and Analytics rows; the switch is `<row>-switch` (on = Analytics allowed)                                                  | AccountPrivacyCard                             |
| `account-privacy-status`                                                             | Saved on … / Not answered yet                                                                                                                       | AccountPrivacyCard                             |
| `sign-in-workspace-card`                                                             | Settings › Account › "Workspace at sign-in" card (two or more workspaces)                                                                           | SignInWorkspaceCard                            |
| `sign-in-workspace-option-automatic` · `sign-in-workspace-option-<slug>`             | Its radio rows: the workspace used last, or one workspace                                                                                           | SignInWorkspaceCard                            |
| `account-privacy-policy`                                                             | Privacy policy link (when `VITE_PRIVACY_POLICY_URL` is set)                                                                                         | AccountPrivacyCard                             |

---

## Command menu (⌘K, `CommandPalette`)

Groups and rows render only for what the access in force (View-as included) may see.

| Test ID           | Element                                                                   | File                                            |
| ----------------- | ------------------------------------------------------------------------- | ----------------------------------------------- |
| `command-palette` | The dialog ("Command menu"; 12vh from the top, `min(640px, 100% − 32px)`) | `components/CommandPalette/CommandPaletteShell` |

---

## Shared confirm (`ConfirmDialog`)

Every confirm — plain, reason (`reason` set) and the session warning — takes one frame
(`ConfirmPanel`, `confirm-panel.tsx`): the end panel from `md` (`data-layout="panel"`), the
bottom sheet below (`data-layout="sheet"`). The plain and the reason confirm share the first
four ids. A plain confirm whose specs already named its ids passes them as `testIds` (L-62):
Settings' discard prompt `settings-discard-dialog` / `-stay` / `-leave`, delete account
`account-delete-cancel` / `-confirm`, cancel subscription `billing-cancel-dialog` /
`billing-cancel-confirm`, the profile save `profile-confirm-cancel` / `-save`.

| Test ID          | Element                                                                       | File                               |
| ---------------- | ----------------------------------------------------------------------------- | ---------------------------------- |
| `confirm-dialog` | The confirm (`role="alertdialog"`) — the end panel from `md`, the sheet below | `shared/components/ConfirmDialog/` |

---

## Toasts (`AppToaster` + `notify`)

One design — the toast bar — always bottom-centre, the top layer above every drawer, sheet and
dialog, and on a phone 16px above the bottom stack (`--floating-bottom-offset` + notice + "New" +
safe area).

| Test ID         | Element                                                                    | File                                    |
| --------------- | -------------------------------------------------------------------------- | --------------------------------------- |
| `app-toast`     | One toast (`data-toast-pending` while the immediate host shows it)         | `shared/notify/ToastBar.tsx`            |
| `toast-action`  | Its action — "Undo" (`notify.undo`, 10s) or the caller's ("Retry")         | ToastBar (via CustomToast / AppToaster) |
| `toast-dismiss` | Dismiss × — only on a toast with no timer ("Update available"); snoozes it | ToastBar (via CustomToast / AppToaster) |

---

## Shared data table

Every list table carries these, prefixed by its `tableId` (`members-table-row`); a table without
one uses `data` (`data-table-row`). A control mounted per row shares one id — reach it by
index or scope it to its row.

| Test ID                                         | Element                                                                                                                                    | File                      |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| `<tableId>-table-bulk-bar`                      | Bulk bar; `-bulk-select-all`, `-bulk-clear`, `-bulk-<actionId>`                                                                            | `DataTableBulkBar/`       |
| `<tableId>-row-action-<actionId>` / `-row-more` | Row actions and the "More actions" menu                                                                                                    | `DataTableRowActions/`    |
| `<tableId>-columns-trigger` / `-columns-panel`  | Columns chooser (shared Picker, multi); rows `-columns-option-<columnId>`, "Show all" `-columns-option-show-all`, search `-columns-search` | `DataTableColumnChooser/` |
| `<tableId>-saved-views`                         | Saved views track                                                                                                                          | `DataTableSavedViews/`    |

---

## Room toolbar (`RoomToolbar`)

A room list's toolbar, prefixed by the same `tableId` (`members-filters-trigger`). The floating
"New" exists only below `md` (`data-slot="fab"`, portalled to `body`); from `md` the same action
ids sit in the toolbar. A list's own Filters (the `filtersSlot`) keeps the
`<tableId>-filters-trigger` / `-filters-clear` / `-filters` ids.

| Test ID                                            | Element                                                                     | File                       |
| -------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------- |
| `<tableId>-tabs` / `-tab-<tabId>`                  | Tab track (room tabs `nav`, or view tabs `tablist`) and each tab            | `RoomToolbar/RoomTabs/`    |
| `<tableId>-tabs-more`                              | "More ⌄" (folded tabs); its list `-tabs-more-panel`, rows `-option-<tabId>` | `RoomToolbar/RoomTabs/`    |
| `<tableId>-search`                                 | List search (`data-expanded`)                                               | `RoomToolbar/RoomSearch/`  |
| `<tableId>-filters-trigger` / `-filters-clear`     | Filters button / joined × "Clear all filters"                               | `RoomToolbar/RoomFilters/` |
| `<tableId>-filters`                                | Filters popover (bottom sheet below `md`)                                   | `RoomToolbar/RoomFilters/` |
| `<tableId>-filters-clear-all` / `-save` / `-apply` | "Clear all" · "Save as view" / "Saved as view" · "Apply filter"             | `RoomToolbar/RoomFilters/` |
| `filter-<fieldKey>-from` / `-to`                   | A date section's custom-range pickers                                       | `RoomToolbar/RoomFilters/` |
| `<tableId>-<actionId>` / `<tableId>-new-menu`      | Primary action(s) (`new-member`, `invite`) / the split "⌄" menu             | `RoomToolbar/RoomPrimary/` |
| `<tableId>-fab`                                    | Floating "New" group (phone)                                                | `RoomToolbar/RoomPrimary/` |

---

## Onboarding, invite, org, settings

See grep in `src/` or sections above for: `onboarding-*`, `accept-invite-*`, `organization-*`, `settings-*`, `organizations-*`, `create-organization-*`.

### Accept invite

| Test ID                 | Element       |
| ----------------------- | ------------- |
| `accept-invite-page`    | Page root     |
| `accept-invite-loading` | Spinner state |
| `accept-invite-success` | Success state |
| `accept-invite-error`   | Error state   |
| `accept-invite-login`   | Go to sign in |

---

## System routes

| Test ID                        | Route                                                                      |
| ------------------------------ | -------------------------------------------------------------------------- |
| `not-found-page`               | 404                                                                        |
| `unauthorized-page`            | 403                                                                        |
| `route-error-boundary`         | Error boundary (route and global)                                          |
| `route-error-two-factor`       | A workspace that requires 2FA this session lacks (403 `mfa_required`)      |
| `route-error-two-factor-*`     | Its way in: `-set-up` (Settings → Security), `-sign-in` (sign in again)    |
| `fallback-illustration`        | The status pages' empty-state art (`FallbackState`, `RouteErrorBoundary/`) |
| `fallback-emblem`              | A public status page's emblem (`data-emblem`: missing · locked · broken)   |
| `not-found-back`               | The 404's "Go back", shown when the tab has a page to return to            |
| `retry-error` / `retry-button` | A panel's failed read and its retry (`RetryError/`)                        |
| `widget-error`                 | A section's contained throw — the dashed card (`WidgetErrorBoundary/`)     |
| `offline-indicator`            | The offline notice pill (root-mounted)                                     |

---

## Shared primitives

Rendered inside any room; scope them to the room's own container in a spec.

| Test ID                          | Element                                                                                                                                                                                                                                                                       | Source                                        |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `empty-state`                    | Empty-state root, unless the caller names it (`testId`) — `data-tone` on the illustrated room look and the compact one; `data-variant="compact"` on an empty list inside a populated screen, `"card"` on the dashed card, `"inline"` on a one-liner that is not an empty list | `shared/components/EmptyState/EmptyState.tsx` |
| `empty-state-illustration`       | The tone's illustration — `data-size` `room` (96px), `compact` (48px) or `card`                                                                                                                                                                                               | `shared/components/EmptyState/EmptyState.tsx` |
| `empty-state-action`             | 36px primary create action (`EmptyStateAction`)                                                                                                                                                                                                                               | `shared/components/EmptyState/EmptyState.tsx` |
| `empty-state-clear-filters`      | "Clear filters" in the filtered empty state                                                                                                                                                                                                                                   | `shared/components/EmptyState/EmptyState.tsx` |
| `skeleton-rows` · `skeleton-row` | Skeleton block (flat, or with `shimmer` a staggered sheen) · one placeholder row                                                                                                                                                                                              | `shared/components/SkeletonRows/`             |
| `person-avatar-photo`            | A person's photo over their initials (`PersonAvatar` `src`; the Settings profile preview)                                                                                                                                                                                     | `shared/components/Cells/`                    |

---

## Boot splash (launch L-52)

The HTML `#app-splash` (no test id of its own — `role="status"`, "Loading Magnozy") and the
greeting block the React slot renders into it. Gone once the splash exits.

| Test ID                                   | Element                                                               | Source                             |
| ----------------------------------------- | --------------------------------------------------------------------- | ---------------------------------- |
| `app-splash-mark` · `app-splash-wordmark` | The 64px mark with its halo · the wordmark (frames 1–4, CSS)          | `index.html`                       |
| `app-splash-block`                        | The greeting block (frame 5); carries `--app-splash-block-delay`      | `shared/components/AppSplashSlot/` |
| `app-splash-greeting`                     | "Good morning, <first name>" (org layout's first load, session ready) | `shared/components/AppSplashSlot/` |
| `app-splash-progress`                     | The ticker (online)                                                   | `shared/components/AppSplashSlot/` |
| `app-splash-ticker`                       | The ticker's moving reel                                              | `shared/components/AppSplashSlot/` |
| `app-splash-offline` · `app-splash-retry` | Offline notice (`role="alert"`) · its Retry (reloads the boot URL)    | `shared/components/AppSplashSlot/` |

---

## Organization routing (added 2026-06-11)

| Test ID                                                        | Element                                                       | Source                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------ |
| `organization-page`                                            | Organization picker page                                      | `pages/organization/OrganizationPickerPage.tsx`                    |
| `organization-picker-option-<slug>`                            | Picker card per organization                                  | `pages/organization/OrganizationPickerPage.tsx`                    |
| `organization-picker-create`                                   | Picker create-organization button                             | `pages/organization/OrganizationPickerPage.tsx`                    |
| `organization-picker-default-<slug>`                           | The star that makes a workspace open at sign-in               | `pages/organization/OrganizationPickerPage.tsx`                    |
| `organization-picker-paused-<slug>`                            | "Paused" on a paused team's row (#77)                         | `pages/workspaces/components/WorkspaceRow/`                        |
| `organization-picker-default-badge-<slug>`                     | "Default" on the workspace that opens at sign-in              | `pages/organization/OrganizationPickerPage.tsx`                    |
| `organization-picker-default-hint`                             | The hint under the list about the star                        | `pages/organization/OrganizationPickerPage.tsx`                    |
| `organization-picker-invitations`                              | Picker's pending-invitations section (D84)                    | `pages/organization/components/InvitationList/`                    |
| `organization-picker-invitation-<id>`                          | One pending invitation row                                    | `pages/organization/components/InvitationList/`                    |
| `organization-picker-invitation-accept-<id>` / `-decline-<id>` | Accept / Decline an invitation                                | `pages/organization/components/InvitationList/`                    |
| `organization-picker-decline-dialog` / `-confirm` / `-cancel`  | The decline confirm                                           | `pages/organization/components/InvitationList/`                    |
| `suspended-page`                                               | Suspended-organization blocked state                          | `pages/organization/$organizationSlug/suspended/SuspendedPage.tsx` |
| `suspended-switch-organization`                                | Switch-organization button                                    | `pages/organization/$organizationSlug/suspended/SuspendedPage.tsx` |
| `settings-modal`                                               | Global settings drawer (hash-driven; `role="dialog"`, L-65)   | `shared/components/SettingsModal/SettingsModal.tsx`                |
| `settings-nav-<scope>-<section>`                               | Settings nav items (e.g. `settings-nav-organization-members`) | `shared/components/SettingsModal/SettingsNav.tsx`                  |
| `settings-section-tile`                                        | The open section's 40px icon tile in its head row (L-65)      | `shared/components/SettingsModal/SettingsPanelShell.tsx`           |

## Settings' child drawers and the platform drawers (L-65)

Every centred dialog became a `RecordDrawer` (L-65). The forms Settings opens stack on it as
child drawers whose dismiss reads "Back"; Create organization opens from the org switcher and the
picker. Each keeps the ids its dialog had and moves the content id onto the drawer root; every
drawer also derives `<root>-title`, `<root>-close` (the ×), `<root>-body` and `<root>-footer`,
and its dismiss is `<root>-dismiss` unless named below.

| Test ID                                                              | Element                                               | Source                                                                    |
| -------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------- |
| `step-up-dialog`                                                     | Re-authentication drawer root (stacked on what asked) | `shared/components/StepUpDialog/StepUpDialog.tsx`                         |
| `role-create-open` / `role-create-dialog` / `role-create-form`       | "New role", the role drawer root and its form         | `shared/components/CreateRoleDialog/CreateRoleDialog.tsx`                 |
| `invite-member-open` / `invite-member-dialog` / `invite-member-form` | "Invite member", the invite drawer root and its form  | `shared/components/InviteMemberDialog/InviteMemberDialog.tsx`             |
| `create-organization-dialog`                                         | Create organization drawer root (switcher and picker) | `shared/components/CreateOrganizationDialog/CreateOrganizationDialog.tsx` |

## Shared pickers (`shared/components/Picker/`)

Every picker derives its ids from one base id the caller passes (`testId`; default `picker`,
`date-picker`, `time-picker`, `calendar-picker`). The panel id is the same whether it opens as
the popover (from `md`) or the bottom sheet (`data-picker-surface="popover" | "sheet"`).

| Test ID | Element | Source |
| ------- | ------- | ------ |

## Record drawer (shared, launch L-17)

Every room's create / show / edit drawer is a `RecordDrawer`; the screen passes its own root id
(`testId`, e.g. `settings-modal`, default `record-drawer`) and the parts derive theirs from it.
Below, `<d>` is that root id.

| Test ID                                                | Element                                                                                                                                     | Source                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `<d>`                                                  | Drawer panel (`role="dialog"`, named by its title)                                                                                          | `shared/components/RecordDrawer/`      |
| `<d>-title` / `<d>-tag` / `<d>-badges`                 | Title (focused on open), tag pill, badge strip                                                                                              | RecordDrawer                           |
| `<d>-close`                                            | × — floating outside the edge from `md` up, inside the header on a phone                                                                    | RecordDrawer                           |
| `<d>-body`                                             | Scrolling body                                                                                                                              | RecordDrawer                           |
| `<d>-quick-fill` / `<d>-quick-fill-<id>`               | "Quick fill" row and one preset chip                                                                                                        | `shared/components/QuickFillRow/`      |
| `<d>-steps` / `<d>-step-<id>`                          | Step accordion and one card (`data-status`: open · done · missing · later)                                                                  | `shared/components/DrawerSteps/`       |
| `<d>-step-<id>-trigger` / `-peek` / `-next`            | Card head, collapsed summary (the values alone, "N not filled"), the "Next: … →" button                                                     | DrawerSteps                            |
| `<d>-footer` / `<d>-summary`                           | Footer and its summary                                                                                                                      | `shared/components/DrawerFooter/`      |
| `<d>-start`                                            | The footer's start controls (`footerStart` — the task drawer's Snooze, Assigned)                                                            | DrawerFooter                           |
| `<d>-main` / `<d>-aside`                               | The form and the column at the inline end (`aside`); on a phone the column's pane                                                           | RecordDrawer                           |
| `<prefix>-tabs` / `<prefix>-tab-<pane>`                | A phone's form · column switch (`aside.panes`)                                                                                              | RecordDrawer                           |
| `<d>-dismiss`                                          | Cancel / Back (stacked child) / Close (read-only)                                                                                           | DrawerFooter                           |
| `<d>-delete` / `<d>-save-and-add` / `<d>-save`         | Delete, "Save & add another" (never on a phone), primary — a drawer whose specs name them passes `deleteTestId` / `saveTestId`              | DrawerFooter                           |
| `<d>-not-saved`                                        | "Not saved · your changes are kept" after a failed save                                                                                     | DrawerFooter                           |
| `<d>-save-keys`                                        | The primary's "⌘ ↵" / "Ctrl ↵" hint (decorative; from `md` with a fine pointer) — ⌘ / Ctrl Enter anywhere in the drawer presses the primary | DrawerFooter                           |
| `confirm-dialog` / `confirm-accept` / `confirm-cancel` | "Discard changes?" prompt of a dirty drawer (Discard / Keep editing)                                                                        | `shared/hooks/useUnsavedChangesGuard/` |

### Drawer fields — write less (feat-write-less-2026-10-14-oixr)

The shared field pieces derive these from the field's own `data-testid` (`<f>` below), so every
drawer that tags its field gets them. The voice ones come from the common `VoiceField`, so the
reason confirm's note (`confirm-note`) carries them too.

| Test ID               | Element                                                                                                                                                 | Source                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `<f>-voice`           | A field's microphone — only where the browser recognises speech; `aria-pressed` while listening; out of the tab order (⌘ / Ctrl ⇧ Space from the field) | `VoiceField/` (`DrawerTextarea`, a `DrawerInput` with `dictation`, the reason and cancel notes) |
| `<f>-voice-status`    | "Listening…" / "Hearing you…" / a blocked-microphone or no-speech note — under a note, floating under a line                                            | VoiceField                                                                                      |
| `<f>-voice-hint`      | "Say “full stop”, “comma”, “new line” or “scratch that”" after "Listening…", before any words                                                           | VoiceField                                                                                      |
| `<f>-interim`         | Words still being recognised (shimmering, not yet in the field)                                                                                         | VoiceField                                                                                      |
| `<f>-suggestion-<id>` | A chip under the field that writes its text into it (hides once used)                                                                                   | DrawerTextarea                                                                                  |
