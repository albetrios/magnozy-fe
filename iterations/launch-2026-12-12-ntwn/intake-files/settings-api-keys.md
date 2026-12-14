# Screen: Settings · API keys

- Route: /organization/:organizationSlug/settings/api-keys
- Purpose: Create, rotate and revoke API keys that let other tools (e.g. Zapier) talk to the workspace.
- Entry points: Settings side menu "API keys" (group "Workspace", icon key, value = number of keys e.g. "1"); You menu → Profile then side menu.
- Exit points: other settings items; close; mobile back → settings list.
- Access: Prototype shows the page and every action to all roles; the page note says "A key can do what your role allows." Build: Owner/Admin/Editor can create, rotate and revoke keys; a key acts with its creator's role. Viewer: list only, "Create an API key" section and Rotate/Revoke hidden, note "Ask an Admin to create API keys." (assumed — not in prototype). Every create/rotate needs a re-auth step ("Confirm it's you").
- Layout shell: settings dialog over the current app page (desktop centered dialog with side menu; phone full-screen pushed page)
- Breakpoints: desktop ≥900px · tablet 768–899px (list OR page) · mobile ≤767px (full screen)

## Regions (top to bottom)

| Region | Contains | Desktop | Mobile | Notes |
| ------ | -------- | ------- | ------ | ----- |
| Settings frame + header | eyebrow "Workspace settings · {Workspace}", H1 "API keys", desc | as settings-members.md | sticky 56px bar; H1 32px | desc "API keys let other tools talk to your workspace." |
| Create an API key | section: H2, Name field + hint, "Expires" chip group, save bar with "Create key" | sections column gap 16px, margin-top 22px; card `var(--card)`, 1px `var(--line)`, radius 24px, padding 24px; H2 Bricolage 800 21px | padding 16px radius 20px; H2 16px; save bar sticky at bottom of panel, button full width 48px radius 14px 15px; chips 4-up grid | — |
| API keys list | section: H2 "API keys", rows, empty box, note | same card | rows wrap: actions move under text (indent 52px) | note 12.5px muted margin-top 14px |

## Data display

Primitive: list

| Field             | Value |
| ----------------- | ----- |
| Columns (ordered) | tile 44×44 radius 14px butter `#FFE58A`/`#5C4300`, rotate −5°/+4°, key icon 19px · name (700 15px) · sub "{prefix}… · added {D Mon YYYY} · {expiry}" (DM Mono 12px muted) · "Rotate" · "Revoke" |
| Column widths     | text flex 1 1 210px; buttons auto |
| Sortable          | no; creation order, oldest first (new keys append) |
| Row height        | padding 14px 0 (≈72px), 1px `var(--line2)` top border between rows |
| Row click         | none |
| Row actions       | Rotate (neutral outline, aria "Rotate {name}"), Revoke (danger outline, aria "Revoke {name}") — 40px, padding 0 12px, radius 12px, 600 13.5px |
| Selection         | none |
| Mobile behaviour  | collapse; tile 40px; buttons wrap to second line, 44px min height |
| Pagination        | none (assumed max 25 keys per workspace — not in prototype) |

Prefix = first 8 chars of the secret (e.g. "ak_8f2a1"), followed by "…". Secret format: "ak_" + 64 lowercase hex chars. Dates "3 Nov 2026" (D Mon YYYY, workspace tz assumed Asia/Kolkata). Expiry text: "never expires" or "expires {D Mon YYYY}" (prototype: 30 days → "expires 20 Dec 2026", 90 days → "expires 18 Feb 2027", 1 year → "expires 20 Nov 2027", computed from create date).

## Forms

| Order | Field | Type | Label | Placeholder | Help | Required | Validation |
| ----- | ----- | ---- | ----- | ----------- | ---- | -------- | ---------- |
| 1 | Name | text | Name | e.g. Zapier | Name it after the tool that will use it. | yes | trimmed; empty → "Create key" disabled and Enter does nothing (no message). Max length: none in prototype (assumed 40 chars, matching the dialog input limit). Duplicate names allowed in prototype (assumed allowed). |
| 2 | Expires | chip group (`role="group"` aria "Expires", aria-pressed; chip aria "Expires: {label}") | Expires | — | — | yes | default "Never"; options Never, 30 days, 90 days, 1 year |

Field style: width 100%, min-height 48px (40px ≥900px), padding 12px, 1.5px `var(--line)`, radius 14px (12px desktop), 15px (14px ≥900px); focus border `var(--pri-deep)`, transition .15s. Label 600 13.5px margin-bottom 7px; hint 12.5px muted margin-top 6px.
Chip: 32px, padding 0 12px, radius 999px, 600 13px, 1.5px border; on = `var(--pri)` fill, `var(--on-pri)` text; off = transparent, `var(--line)` border, ink.

- Error display: n/a in prototype (button simply disabled). Server errors assumed as toast "Couldn't create the key. Try again."
- Submit: "Create key" right-aligned in the save bar (top border 1px `var(--line2)`, padding-top 16px, margin-top 20px); 44px, padding 0 20px, radius 12px, 700 14px. Enabled (name not blank): `var(--pri)` / `var(--on-pri)`, cursor pointer. Disabled: `var(--line)` bg, `var(--faint)` text, `aria-disabled="true"`, cursor default. Transition background/color 180ms. Enter in Name submits.
- Loading: none in prototype; assumed spinner in button after re-auth.
- Success: re-auth → secret dialog; key appended to the list; Name and Expires reset (blank, Never).
- Dirty-state guard: none.

## Popups

| Field           | Value |
| --------------- | ----- |
| Shape (desktop) | Centered alertdialog (z-index 80, overlay `rgba(20,12,40,.52)` blur 4px; card max-width 450px, radius 28px, padding 28px) |
| Shape (mobile)  | Bottom sheet ≤767px (radius 28px 28px 0 0, slide-up 280ms) |
| Trigger         | Create key → "Confirm it's you" → "Copy your new key"; Rotate → confirm → re-auth → "Copy the new secret for {name}"; Revoke → confirm |
| Size            | max-width 450px |
| Dismiss         | overlay, Esc, secondary. Secret dialog has no secondary button but overlay/Esc still close it (secret is then lost; build: require the primary button — assumed) |
| Header          | sticker 58×58 radius 18px rotate −6°: butter `#FFE58A` (key / shield icon 26px) or pink `#FFC2D4` + alert for Revoke; title Bricolage 800 27px |
| Footer          | [secondary "Cancel"] [alt] [primary]; 44px each, gap 10px, wrap |
| Multi-step      | yes — create: re-auth → secret; rotate: confirm → re-auth → secret |
| Initial focus   | primary button (assumed); focus trapped |

Re-auth dialog (user has a passkey): title "Confirm it's you", icon shield, body "Use a passkey, or a 6-digit code we email to {email}, before you create an API key." (rotate: "…before you rotate an API key."), buttons "Cancel" / "Email me a code" / "Use a passkey" → toast "Passkey checked". Without passkey: body "Enter the 6-digit code we email to {email} before you create an API key.", primary "Email me a code".
Secret dialog: title "Copy your new key" (rotate: "Copy the new secret for {name}"), body "This is the only time the full key is shown. Store it somewhere safe.", code box (DM Mono 13.5px lh 1.8, `var(--line2)` bg, 1px `var(--line)`, radius 14px, padding 12px 16px, break-all), primary "Copy and close" → clipboard + toast "API key copied".
Rotate confirm: "Rotate {name}?" / "You get a new secret for this key. The old one stops working straight away, so update {name} right after." / "Cancel" + "Rotate key" (primary `var(--pri)`). Prefix and added date update.
Revoke confirm: "Revoke {name}?" / "Anything using this key will stop working straight away." / "Cancel" + "Revoke key" (danger) → toast "{name} key revoked".

## Multi-step flow

- Steps (ordered): Create: fill name + expiry → "Confirm it's you" → "Copy your new key". Rotate: "Rotate {name}?" → "Confirm it's you" → "Copy the new secret for {name}". Revoke: one confirm.
- **Sequence varies by input?** yes — re-auth step: has passkey → "Use a passkey" (primary) or "Email me a code" (alt); no passkey → only "Email me a code". Revoke skips re-auth.
- Progress indicator: none
- Navigation: Cancel at any step aborts without changes
- Per-step validation: Name must be non-blank before step 1
- Edit mode: n/a — keys can't be renamed (assumed)

## Preview / animated panels

| Field                  | Value |
| ---------------------- | ----- |
| Surfaces               | n/a — no preview |
| Switching              | n/a |
| Surface per input type | n/a |
| Frame sequence         | n/a |
| Frame durations        | n/a |
| Progressive reveal     | n/a |
| Static fallback        | n/a |

## Icons

| Element | Icon name | Size | Semantic? |
| ------- | --------- | ---- | --------- |
| Side-menu item / row tile / secret dialog | key | 17 / 19 / 26px | no |
| Re-auth dialog | shield | 26px | no |
| Revoke dialog | triangle-alert | 26px | no |
| Close settings | x | 18px | yes |

Library: Lucide · Weight: stroke 2

## Motion

| Element | Property | Duration | Easing |
| ------- | -------- | -------- | ------ |
| Create key button | background, color | 180ms | ease |
| Name input | border-color | 150ms | ease |
| Dialog | fade 200ms + scale .94→1 220ms | 220ms | ease |
| Toast | slide-up fade; auto-hide 2200ms | 280ms | cubic-bezier(.2,.8,.2,1) |

Reduced-motion: dialogs appear without scale (assumed).

## States

| Surface | Loading | Empty | Error |
| ------- | ------- | ----- | ----- |
| Key list | assumed 2 skeleton rows | dashed box "No API keys yet." (1.5px dashed `var(--line)`, radius 16px, padding 16px, 14px muted) | assumed "Couldn't load API keys." + retry |
| Create | n/a | button disabled while name blank | re-auth failure assumed toast "That didn't work. Try again." |
| Permission | — | — | Viewer: read-only (assumed) |

Edge cases: long key names wrap; sub line wraps on mobile; one key → no top border; many keys scroll inside panel.

## Copy

| Key | Exact string |
| --- | ------------ |
| nav.label | API keys |
| title | API keys |
| desc | API keys let other tools talk to your workspace. |
| create.title | Create an API key |
| field.label | Name |
| field.ph | e.g. Zapier |
| field.hint | Name it after the tool that will use it. |
| chips.label | Expires |
| chip.* | Never · 30 days · 90 days · 1 year |
| btn.create | Create key |
| list.title | API keys |
| row.sub | {prefix}… · added {D Mon YYYY} · {never expires / expires D Mon YYYY} |
| btn.rotate | Rotate |
| btn.revoke | Revoke |
| empty | No API keys yet. |
| note | A key can do what your role allows. |
| reauth.title | Confirm it's you |
| reauth.body.pk | Use a passkey, or a 6-digit code we email to {email}, before you {create an API key / rotate an API key}. |
| reauth.body.code | Enter the 6-digit code we email to {email} before you {create an API key}. |
| reauth.pk | Use a passkey |
| reauth.code | Email me a code |
| toast.pk | Passkey checked |
| secret.title.new | Copy your new key |
| secret.title.rotate | Copy the new secret for {name} |
| secret.body | This is the only time the full key is shown. Store it somewhere safe. |
| secret.primary | Copy and close |
| toast.copied | API key copied |
| rotate.title | Rotate {name}? |
| rotate.body | You get a new secret for this key. The old one stops working straight away, so update {name} right after. |
| rotate.primary | Rotate key |
| revoke.title | Revoke {name}? |
| revoke.body | Anything using this key will stop working straight away. |
| revoke.primary | Revoke key |
| toast.revoked | {name} key revoked |
| dlg.cancel | Cancel |
| empty.dialogName | Give it a name first (settings dialog name-input guard; shown as toast if a name prompt is submitted blank) |

Notes: Prototype-only: note suffix "Prototype: keys are random samples and don't work anywhere."; email-code path toast "Code checked. Prototype: no email was sent."; sample key "Zapier" (ak_8f2a1, added 3 Nov 2026, never expires). Keyboard: Tab = Name → chips (Never, 30 days, 90 days, 1 year) → Create key → per row Rotate → Revoke; Enter in Name creates; Esc closes dialog first, then settings.
