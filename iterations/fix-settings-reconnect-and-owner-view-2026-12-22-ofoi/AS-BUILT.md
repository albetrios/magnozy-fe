# fix-settings-reconnect-and-owner-view-2026-12-22-ofoi — as built

What was actually built, ledger row by ledger row, against the approved plan in
[`KICKOFF.md`](KICKOFF.md). Started 2026-12-22.

## Rows

| #   | Ledger row                        | Planned                                                                                                  | Actually built                                                                                                                                                                                                                                                                                                                                                                                                                            | Difference | Why | Decision | Commit       | Reviewed                                                      |
| --- | --------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --- | -------- | ------------ | ------------------------------------------------------------- |
| #1  | 1 — Bug 8 reconnect from Settings | `startReconnect` stashes the return before leaving; the reconnected branch refreshes everything (D4, D5) | As planned; `connect-return.ts` comments now say where a Settings reconnect lands. Tests: `connected-accounts-api.test.ts` +2, `useConnectFlow.test.ts` +1; `pnpm test:select --run` 112 files / 1276 tests green. Live (1440 + 375), from the business row and from the account's page: "Reconnected Asha Bakes · 1 account is working again.", saved status connected, Done returns to the same Settings page with no "Needs reconnect" | —          | —   | D4, D5   | (row commit) | 2026-12-22 · Claude (user's prompt approves every row review) |

## Revisions to upcoming rows

| #   | Ledger row | Revised row | Decision |
| --- | ---------- | ----------- | -------- |
