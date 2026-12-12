# `pages/callback-error` — Sign-in failed

Route: `/auth/callback-error?reason=` (D10). Where the OAuth callback (`pages/callback/`) sends a
visitor whose identity provider came back cancelled, with an error, or with a state mismatch —
instead of bouncing them to `/login` with an error flag. Public; mounted straight on the root
route (the status frame is full-bleed, so it needs neither the auth nor the public shell). The
island folder is flat — the auth URL prefix has no island of its own.

`reason` (`callback-error.search.ts`) is one of `access_denied`, `invalid_state`,
`server_error`; anything else is dropped. The copy is the same for every reason (the design has
one message).

## Files

| File                          | Responsibility                                                       |
| ----------------------------- | -------------------------------------------------------------------- |
| `callback-error.route.tsx`    | Route marker — exports `Component` rendering `CallbackErrorPage`.    |
| `callback-error.manifest.ts`  | Manifest — `kind: 'leaf'`, public.                                   |
| `callback-error.search.ts`    | `validateSearch` for `reason`.                                       |
| `callback-error.constants.ts` | Namespace (`auth`), keys and test ids.                               |
| `CallbackErrorPage.tsx`       | Blush "!" tile, heading (focused on mount), body, "Back to sign in". |

## Test IDs

| ID                       | Surface             |
| ------------------------ | ------------------- |
| `callback-error-page`    | The status frame.   |
| `callback-error-content` | The centred column. |
| `callback-error-back`    | Back to sign in.    |
