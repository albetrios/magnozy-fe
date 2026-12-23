# Acceptance — fix-inbox-truth-and-handover-2026-12-23-tmjn

Intake mode `brief`. The server's own evidence is in magnozy-be's `plans/acceptance.md` of the same iteration.

| #   | Bug | Criterion                                                                               | Side   | Source                                  | Result | Evidence                                                                             |
| --- | --- | --------------------------------------------------------------------------------------- | ------ | --------------------------------------- | ------ | ------------------------------------------------------------------------------------ |
| 1   | #1  | A team photo, then the owner's message from the phone: both show, the owner's once      | server | [BRIEF.md:36](../intake-files/BRIEF.md) | met    | the running website against the sibling server: both show                            |
| 2   | #1  | The owner's message shows while Instagram is slow, the team reply once                  | server | [BRIEF.md:37](../intake-files/BRIEF.md) | met    | server replay with the answer held back                                              |
| 3   | #2  | The newest message unsent → "Message removed"; edited → the new words; without a reload | both   | [BRIEF.md:38](../intake-files/BRIEF.md) | met    | `conversation-format.test.ts`; the running website at 1280 and 390 pixels, no reload |
| 4   | #2  | An older message unsent or edited leaves the line as it is                              | server | [BRIEF.md:39](../intake-files/BRIEF.md) | met    | proven on the server and in the running website: the line stayed                     |
| 5   | #3  | A sent photo shows right after the send and after a reload                              | both   | [BRIEF.md:40](../intake-files/BRIEF.md) | met    | `useInbox.test.tsx`; the running website: about 0.6 s after the send                 |
| 6   | #4  | A failed or refused reply leaves the automation running                                 | server | [BRIEF.md:41](../intake-files/BRIEF.md) | met    | server replay                                                                        |
| 7   | #4  | A re-sent reply Instagram took stops it and assigns the chat                            | server | [BRIEF.md:42](../intake-files/BRIEF.md) | met    | the sibling's integration tests                                                      |
| 8   | #5  | An Editor made Viewer holds no chat; made Admin keeps them                              | server | [BRIEF.md:43](../intake-files/BRIEF.md) | met    | the running website: Unassigned                                                      |
| 9   | #5  | A chat cannot be assigned to a Viewer                                                   | server | [BRIEF.md:44](../intake-files/BRIEF.md) | met    | server replay: refused                                                               |
| 10  | #6  | A message with link buttons shows its words in the chat and the list                    | server | [BRIEF.md:45](../intake-files/BRIEF.md) | met    | the running website                                                                  |
