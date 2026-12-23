# Test report — fix-automation-delivery-and-builder-2026-12-22-vjpa (magnozy-fe)

What ran at Close: the suite and the static checks on `88b6478`; the Playwright specs and the running app
on `104ab2e`, before the last review point (`17aeb01`, the list's Go live). magnozy-fe has no `iteration:test-report` command, so this report is written
by hand, as KICKOFF §8 asks.

## Results

| Step                                                                                                                    | Result                                             |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Whole Vitest suite, `pnpm test`                                                                                         | pass: 963 files / 7,584 tests                      |
| `validate:tokens`, `validate:theme-axis`, `validate:structure`, `validate:testids`, `validate:i18n`, `validate:logical` | pass                                               |
| `type-check`, `lint`, `biome:check`, `docs:lint`                                                                        | pass                                               |
| Playwright `automations` and `onboarding` specs, against the fixed magnozy-be                                           | pass: 7 of 7, no retry                             |
| Playwright `visual` spec (28 pictures)                                                                                  | 26 pass, 2 red: "paused workspace", light and dark |
| The original steps of the six bugs in the running app                                                                   | pass, see [`acceptance.md`](acceptance.md)         |

## The two red pictures

"Paused workspace" stops before its picture: the page opens the Automations and not the paused screen. The same
two fail in the same way on `main` (`28cc254`), run the same day on the same server, and two earlier
iterations recorded them. This change touches neither the screen nor the test. The spec is not part of PR CI.

## Not run here

- Safari on a real device: the composing-Enter fix is covered by a test that sends Safari's key code.
- Real Instagram: the lab uses a fake one.
