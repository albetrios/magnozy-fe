# Screens

| Slug | Route | Purpose (one line) |
| ---- | ----- | ------------------ |
| sign-in | /login | Sign in with an emailed 6-digit code or with Google. A carousel on the left shows what magnozy does. |
| two-factor | /login/two-factor | Second sign-in step for accounts with 2FA: an authenticator code or a recovery code, with an option to trust this device. |
| sign-in-error | /auth/callback-error | Shown when the Google sign-in callback comes back with an error. Lets the user try again. |
| workspace-invitation | /invite/:inviteToken | Accept or decline an invitation to join a workspace. Covers the valid, accepted, expired, revoked, wrong-account and signed-out states. |
| workspaces | /workspaces | Pick which workspace to open, search them, or create a new one. |
| onboarding | /onboarding | First-run setup for a new user: connect Instagram, give your name, name the workspace, pick a goal and build a first automation. |
| app-loading | /loading | Full-page loading state while the app starts. |
| page-not-found | /404 | 404 page for an unknown URL, with a way back to automations. |
| no-access | /organization/:organizationSlug/forbidden | 403 page: the user is signed in, but their role can't open this area. |
| something-went-wrong | /error | Generic error page for an unexpected failure, with retry and a way back. |
| workspace-paused | /organization/:organizationSlug/paused | Shown when a workspace has been suspended by an admin or by a billing problem; its automations are paused. |
| automations | /organization/:organizationSlug/automations | Home screen: status headline, problems that need the user, and a list of automations to filter, sort, search, pause or delete. |
| new-automation | /organization/:organizationSlug/automations/create | Sheet for choosing where a new automation starts: the place, the trigger and an optional template. |
| automation-builder | /organization/:organizationSlug/automations/:automationId/edit | Step-by-step editor: trigger and keywords, messages, links, follow gate and data capture, with a live phone preview and test run, ending in Go live. |
| connect-instagram | /organization/:organizationSlug/connect | Connect an Instagram professional account to the workspace through Meta login, or reconnect one. |
| inbox | /organization/:organizationSlug/inbox | Read and reply to conversations that automations started or that need a person, with filters and search. |
| audience | /organization/:organizationSlug/audience | Table of contacts magnozy has collected, with search, filter rules, columns, tags, custom properties and bulk select. |
| contact-detail | /organization/:organizationSlug/audience/:contactId | Side drawer with one contact's details: tags, captured email and phone, properties, notes and automation history. |
| broadcasts | /organization/:organizationSlug/broadcasts | List of one-off messages sent to an audience segment, by status: sending, scheduled, draft, sent or cancelled. |
| broadcast-editor | /organization/:organizationSlug/broadcasts/create | Create or edit a broadcast: who gets it, the message and links, and when it is sent. |
| broadcast-report | /organization/:organizationSlug/broadcasts/:broadcastId | Results of a broadcast for each recipient: sent, queued, skipped or failed, plus who replied and who tapped a link. |
| settings-profile | /organization/:organizationSlug/settings/profile | Change your display name, title and avatar. |
| settings-account | /organization/:organizationSlug/settings/account | Your account details, which workspace opens at sign-in, and deleting your account. |
| settings-security | /organization/:organizationSlug/settings/security | Sign-in methods (email code, Google, passkeys), two-factor with recovery codes, and trusted devices. |
| settings-sessions | /organization/:organizationSlug/settings/sessions | See active sessions and sign them out. |
| settings-notifications | /organization/:organizationSlug/settings/notifications | Choose which email notifications you get. |
| settings-appearance | /organization/:organizationSlug/settings/appearance | Choose the light or dark theme, and turn on reduced motion. |
| settings-general | /organization/:organizationSlug/settings/general | Workspace name, slug and logo, ownership transfer, and deleting or leaving the workspace. |
| settings-members | /organization/:organizationSlug/settings/members | Invite, list, filter and manage workspace members and pending invitations. |
| settings-roles | /organization/:organizationSlug/settings/roles | Read-only matrix of what the Owner, Admin, Editor and Viewer roles can do. |
| settings-billing | /organization/:organizationSlug/settings/billing | Plan, billing cycle, usage, payment cards, invoices, upgrades and cancelling. |
| settings-api-keys | /organization/:organizationSlug/settings/api-keys | Create, rotate and revoke API keys for integrations such as Zapier. |
| settings-audit-log | /organization/:organizationSlug/settings/audit-log | Record of every change in the workspace (a Studio plan feature). |
| settings-connected-accounts | /organization/:organizationSlug/settings/connected-accounts | Meta businesses and Instagram accounts connected to the workspace: status, permissions, reconnect and remove. |
