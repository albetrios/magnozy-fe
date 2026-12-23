# Steps 1–3 review — fix-inbox-truth-and-handover-2026-12-23-tmjn

Evidence notation: `path` in magnozy-fe on `main` `57580ae`; `be:` = magnozy-be. **I** = `src/pages/organization/$organizationSlug/inbox`.

## Step 1 — coverage matrix

| File                    | Read fully? | Kind                                                  | Facts it owns                                          | In plan at         |
| ----------------------- | ----------- | ----------------------------------------------------- | ------------------------------------------------------ | ------------------ |
| `intake-files/BRIEF.md` | yes         | brief (the whole change list, shared with magnozy-be) | 6 changes, 10 acceptance criteria, rules, out of scope | KICKOFF §2, §6, §9 |

No prototype and no screen specs arrived (brief from scratch). No intake warnings.

## Step 2 — delta

n/a — initial (from scratch).

## Step 3 — reconcile BRIEF ↔ current code

| Bug | Website part? Evidence                                                                                                                             |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | none — `I/$conversationId/components/MessageBubble/MessageBubble.tsx` already says "Sent from the Instagram app"                                   |
| 2   | yes — `I/shared/conversation-format.ts` `previewBody`: an empty preview falls to the kind's name, "Sent an attachment"                             |
| 3   | yes — `I/shared/hooks/useInbox/useInbox.ts` `logSaved` puts the send's answer in the log without reading it again; the answer has no link (be: C2) |
| 4   | none — the failed send already puts the text back or says "Not sent"                                                                               |
| 5   | none — the chat's holder comes from the server; the website offers no assignment to someone else                                                   |
| 6   | none — `MessageBubble` draws a text above its buttons when there is one                                                                            |

## Questions raised for Step 4

None RED. AMBER defaults are in [`decisions.md`](decisions.md) (D3, D4).
