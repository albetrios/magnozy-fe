# Steps 1–3 — coverage, delta, reconcile — fix-lane-fourteen-edge-cases-2026-12-23-qalx

## Coverage matrix

| File                                                  | Read fully? | Kind           | Screens/facts it owns                                                      | In plan at             |
| ----------------------------------------------------- | ----------- | -------------- | -------------------------------------------------------------------------- | ---------------------- |
| `intake-files/BRIEF.md`                               | yes         | brief          | the builder's link dialog and preview; Audience's "First interaction" rule | KICKOFF §6, ledger 1–4 |
| magnozy-be's `plans/routes-final.md` (same iteration) | yes         | contract C1–C3 | the name fill, the day window                                              | KICKOFF §4, §5         |

## Delta

n/a — initial (a brief from scratch).

## Reconcile — the brief against the current code

| #   | Fact | Brief says                          | Code says (file:line)                                                                                                                                      | Action                |
| --- | ---- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 1   | #1   | already on `main`                   | `src/pages/organization/$organizationSlug/automations/$automationId/edit/components/MessagesSection/MessagesSection.tsx:67-88` reads `getValues`           | prove, no change (D3) |
| 2   | #5   | "Save link" saves everything        | `src/pages/organization/$organizationSlug/automations/$automationId/edit/components/LinkDialog/LinkDialog.tsx:58-61` stops only the browser's default      | ledger 1              |
| 3   | #11  | the mention always shows            | `src/pages/organization/$organizationSlug/automations/$automationId/edit/components/PhonePreview/PreviewScreens.tsx:238`                                   | ledger 2              |
| 4   | #11  | `{name}` shows raw                  | `src/pages/organization/$organizationSlug/automations/$automationId/edit/components/PhonePreview/preview-bubbles.ts:33-70` passes texts and titles through | ledger 2              |
| 5   | #8   | the browser's last 24 hours         | `src/pages/organization/$organizationSlug/audience/shared/audience-filters.ts:350-353`                                                                     | ledger 3              |
| 6   | #8   | a saved segment stores a day window | `src/pages/organization/$organizationSlug/audience/shared/audience-segments.ts:72-76`                                                                      | reused by ledger 3    |
