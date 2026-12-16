---
name: fe-visual-regression
description: The Playwright screenshot-baseline lane — when to add a snapshot, how to update baselines safely, the route × theme-axis matrix. Use when a visual test fails, or for snapshot and baseline work.
trigger: tests/e2e/visual.e2e.test.ts, tests/e2e/*-snapshots/**
triggerNote: Screenshot baselines (needs magnozy-be up; local-only lane)
---

# Visual regression (Playwright screenshot baselines)

Pixel-level regression net for the theming system. One spec —
[`tests/e2e/visual.e2e.test.ts`](../../../tests/e2e/visual.e2e.test.ts) — asserts
`toHaveScreenshot` baselines, which Playwright keeps in a `-snapshots/` folder beside the
spec. None are committed right now: the magnozy rebrand deleted the old brand's set (they
render the logo — `staleBaselines` in `tooling/identity/identity.mjs`), so the first
`pnpm test:visual:update` against a running magnozy-be recreates them. This is the **assertable counterpart of
the `fe-theme-axis-audit` playbook**: an axis audited once stays audited, because its
extreme values are pinned as pixels.

## Ground rules

- **Local-only lane.** Baselines are platform-pinned: `*-chromium-darwin.png` for macOS,
  `*-chromium-linux.png` for a Linux machine or cloud container. Make a Linux set from a
  checkout whose `node_modules` is a real folder — a git worktree's symlinked one makes Vite
  refuse the font files (`/@fs/` 403), and the shots fall back to system fonts. The suite
  needs magnozy-be on `:3000` (Playwright `global-setup` enforces it — env
  steps in `agent-os/skills/fe-playwright-e2e/SKILL.md`). CI never runs it; do not
  wire it into a workflow without a Docker-pinned runner and a fresh baseline set.
- **Determinism is non-negotiable.** Every test inherits
  `page.emulateMedia({ reducedMotion: 'reduce' })` (spec-level `beforeEach`) and
  passes `animations: 'disabled'`. Diff budget: `maxDiffPixelRatio: 0.02` for
  static screens, `0.03` for data-bearing pages. Do not raise a
  budget to make a failure pass — that hides the regression the lane exists to
  catch.
- **A failed visual test is a finding, not an obstacle.** Inspect the
  `test-results/` diff artifacts (`*-diff.png`, `*-actual.png`) before touching
  anything. Only two verdicts exist: the UI change was intentional → update the
  baseline; it was not → fix the code (hand off to `frontend-design` /
  `fe-theme-axis-audit` / `shadcn` per the change).

## Commands

```bash
pnpm test:visual          # run the lane (requires magnozy-be up)
pnpm test:visual:update   # re-record baselines — ONLY after reviewing diffs
```

`test:visual:update` re-records **every** snapshot the run touches; review
`git diff --stat -- tests/e2e/` afterwards and revert
any PNG you did not intend to change. Commit baseline updates in the same commit
as the UI change that caused them, never separately.

## When to add a snapshot (the matrix)

Coverage = **route × color scheme × theme-axis extreme**, kept deliberately lean —
each cell must earn its maintenance cost:

1. **New route island with meaningful UI** → one light + one dark snapshot of the
   settled page (wait for the page testid, not `networkidle`).
2. **New theme axis** (a new `data-<axis>` on `<html>`: today `theme`, `base`,
   `contrast`, `elevation`, `focus`, `icon`, `menu`, `separation`, `shape`) → one
   snapshot pinning its most extreme value on an axis-sensitive route, set via
   `page.evaluate(() => { document.documentElement.dataset.<axis> = '<value>'; })`
   after `gotoApp`.
3. **Axis interactions** only when an audit found a real bug in a combination
   (e.g. `dark + separation:hairline + menu:glass`) — pin the fixed combination.
4. **The organization** is one serial suite per color scheme: one new owner opens one new
   organization (`openNewOrganizationOnAutomations(page, { name })` from
   `tests/utils/e2e-launch-screens.ts`, a fixed name) under a fixed clock, and the suite walks
   its screens in that one page — Automations (the home, D69) at desktop 1440 and phone 375,
   Broadcasts, Audience, the Settings sheet, the workspace picker, the forbidden page
   (`automations-<desktop|phone>-<scheme>.png`, `<screen>-<scheme>.png`). One sign-up per
   screen would spend magnozy-be's per-IP auth caps. Mask what is per run — the avatar
   (`user-menu-trigger`) and any `<time>`. States the local stack cannot reach for real
   (a paused workspace, a not-yet-onboarded user) are read from rewritten API answers
   (`readTeamOrganizationsAsPaused`, `readUserAsNeedingOnboarding`); record new PNGs on each
   platform you keep baselines for (`pnpm test:visual:update` on macOS writes the `-darwin` set).

Do **not** snapshot every axis × every route (matrix explosion), transient states
(toasts, spinners), or pages whose content is nondeterministic without fixtures.

## Authoring pattern

Follow the existing spec: `gotoApp(page, '<path>')` +
`expectAuthScreenReady`/testid wait from `tests/utils/e2e-hybrid.ts`, authenticated
routes via `openNewOrganizationOnAutomations` from `tests/utils/e2e-launch-screens.ts`,
`fullPage: true`, kebab-case snapshot names (`<route>-<variant>.png`). Selector
conventions stay `fe-playwright-e2e` (hybrid selectors); test ids come from
`fe-e2e-testids`.

## Definition of done

- `pnpm test:visual` green locally with magnozy-be up.
- New/updated PNGs reviewed and committed with the UI change.
- New snapshot names follow `<route>-<variant>.png`; no budget raised.
