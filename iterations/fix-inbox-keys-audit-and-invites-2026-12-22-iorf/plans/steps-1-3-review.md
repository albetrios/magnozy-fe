# Steps 1–3 review — fix-inbox-keys-audit-and-invites-2026-12-22-iorf

Evidence notation: `path` in magnozy-fe on `main` `5cf099f`; `be:` = magnozy-be `main` `009a819`. **C** = `src/pages/organization/$organizationSlug/inbox/$conversationId/components`.

## Step 1 — coverage matrix

| File                    | Read fully? | Kind                          | Facts it owns                                         | In plan at                  |
| ----------------------- | ----------- | ----------------------------- | ----------------------------------------------------- | --------------------------- |
| `intake-files/BRIEF.md` | yes         | brief (the whole change list) | 6 changes, 7 acceptance criteria, rules, out of scope | KICKOFF §2, §6, §9 rows 1–6 |

No prototype and no screen specs arrived (brief from scratch). No intake warnings.

## Step 2 — delta

n/a — initial (from scratch).

## Step 3 — reconcile BRIEF ↔ current code (every bug seen in the running website on `main`)

| Bug | Still a bug on main? Evidence                                                                                                                                                                                                                  | Server gives what is needed?                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 11  | Yes — `C/MessageLog/MessageLog.tsx`: the layout effect on `newestId` always sets `scrollTop = scrollHeight`. Seen: scrolled to the top, moved to the bottom when a message arrived                                                             | —                                              |
| 13  | Yes — `MessageLog.tsx` passes `onRetry` without the `canWrite` it uses for the heart. Seen: a Viewer pressed Retry and was refused                                                                                                             | already refuses                                |
| 14  | Yes — `C/MessageMedia/MessageMedia.tsx` returns the bare thumb without hover; `C/MessageBubble/MessageBubble.tsx` cuts the caption at two lines. Seen: a tap opened nothing                                                                    | —                                              |
| 12  | Yes — `useSendReply` starts every send at once; the server stamps and sends without an order. Seen: Instagram got the second reply first, and the order changed after a reload                                                                 | be R1                                          |
| 34  | Yes — `src/shared/api/organization-api.ts` drops `status`. Seen: a turned-off key looked like a working one, with Rotate                                                                                                                       | `status` is served; be R2 refuses the rotation |
| 35  | Yes — `src/shared/hooks/useMeContext` refreshes the query, but nothing carries the answer to `useOrganizationStore`; `ensurePermissionsFor` keeps the first set. Seen: 72 s after the role changed the menu was the old one, a reload fixed it | `my_permissions` on `me/context`               |

## Questions raised for Step 4

None RED. AMBER defaults are in [`decisions.md`](decisions.md) (D4–D13).
