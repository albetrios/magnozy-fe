# Brief — An open Broadcasts page never uses up the request limit while a broadcast goes out

Follow-up of `fix-broadcasts-tell-the-truth-2026-12-23-pkas` (bugs 16–19, 21–26), found on `main` (`168c5d62`) while repeating those bugs there.

## Why

While a broadcast is on its way, the page reads the broadcasts ten times every 5 seconds: the live check, the list, the top line twice (the second read came with bug 18) and six status counts. That is 120 reads a minute; magnozy-be allows 100 a minute per person. Measured on `main` with the page left open for 80 seconds: 39 of 169 requests were refused, the first after 39 seconds. A press such as Cancel can be refused with them.

## What changes

1. The status counts are read again when a broadcast on its way changes its status, joins or leaves, and every 20 seconds; no longer every 5 seconds.
2. The cancelled broadcasts behind "people reached" are read again when a broadcast leaves the ones on their way and sent, after any change made on the page, and every 10 seconds; no longer every 5 seconds.

## Affected screens, entities and routes

- **Screens:** Broadcasts (the list, its top line and its status menu); the editor and the report open over it. Nothing on them looks different.
- **Entities:** none.
- **Routes:** `GET /app/broadcasts`, called less often. No contract change.

## Rules

- Every number stays true: a read waits only when what it shows rarely changes, and never longer than 20 seconds.
- A press by the user always refreshes everything, as before.

## Acceptance criteria

1. With one broadcast on its way, the page makes at most 65 broadcast reads in a minute, and none is refused.
2. A scheduled broadcast that starts moves from one status count to the other within one poll.
3. "People reached" never dips when a broadcast is cancelled, also when somebody else cancels it (bug 18).
4. A message that was on its way when its broadcast was cancelled counts in "people reached" within 15 seconds while another broadcast is on its way; after the last one, at the page's next refresh, as before.
5. The list, the live check, the stop note and the sent numbers are read every 5 seconds, as before.

## Out of scope

Any text, layout or route; magnozy-be's limit; bug 20.
