#!/usr/bin/env node
/**
 * Measure first-paint JS/CSS from dist/index.html (entry + modulepreloads only).
 * Avoids summing every lazy `index-*.js` chunk that Vite emits alongside the entry.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { firstPaintAssets } from './first-paint.mjs';
import { parseCommandLine } from './script.mjs';

const { values: commandLine } = parseCommandLine(process.argv.slice(2), {
  options: { json: { type: 'boolean' } },
});

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const html = readFileSync(path.join(root, 'dist/index.html'), 'utf8');

const css = html.match(
  /<link rel="stylesheet" crossorigin href="(\/assets\/index-[^"]+\.css)">/,
)?.[1];

const jsPaths = firstPaintAssets(root).map((file) => `dist/${file}`);
const cssPaths = css ? [`dist${css}`.replace(/^\//, '')] : [];

if (jsPaths.length === 0) {
  console.error('run-size-limit: could not parse entry JS from dist/index.html');
  process.exit(1);
}

// Budgets are a RATCHET (same philosophy as coverage thresholds): pinned just
// above the measured first-paint size (JS ~238 kB gz, CSS ~35 kB gz) so any
// regression trips CI immediately — lower as the bundle shrinks, never raise
// to absorb growth.
//
// No `running` key: it is an option contributed by @size-limit/time, which this
// repo does not install (it never measured runtime here — `running` was only
// ever set to false). Re-adding it without that plugin fails the run outright
// with "Config option running needs @size-limit/time plugin".
const config = [
  {
    name: 'Initial JS (entry + vendor)',
    path: jsPaths,
    /*
     * The budget is a declared exemption from the ratchet rule above, set by the owner's
     * decision to leave room for upcoming work (about 10 kB over the last measure); lower it
     * again, per the rule, once that work has landed. Raising it again needs an itemised
     * attribution of the growth, built the same way side by side (no env file, no ambient
     * VITE_ variables) and read through the build's hidden source maps.
     *
     * What keeps the first paint small, and what to check before raising the limit:
     * - `routeTree.tsx` IS the entry chunk: route registrations, manifests and URL readers land
     *   in it, so keep them dependency-free (no zod) and load dialog manifests and page
     *   builders by path (`pnpm build:check` trips on either).
     * - The root-mounted surfaces (Appearance, the consent card, the critical-update notice,
     *   the bug report widget) export only a lazy shell; importing a large constants table
     *   for a few keys drags it onto the first paint.
     * - `en/*.json` is imported statically and the shell draws before any lazy namespace
     *   loads, so English copy the shell shows costs first-paint bytes.
     * - Every registry icon ships in the first-paint icons chunk; the auth runtime (typed
     *   API layer, refresh service, token reader) is first paint by definition.
     * - `vite.config.ts`'s `codeSplitting` collects the static entry graph in one `boot`
     *   group beside `vendor`, `zod` and `query`.
     * - A dependency bump that moves the entry by a few hundred bytes is library code, not
     *   app code: attribute it before touching the limit.
     *
     * 250.3 kB (iterations/fix-lane-seven-edge-cases-2026-12-19-lsvq, decisions D24 and D30): main
     * measured 249.92 kB, 80 B under. Built side by side with `pnpm build --defaults` and read per
     * module through `pnpm build:analyze`, the iteration keeps 1,315 B of minified app code on the
     * first paint (+0.32 kB gzipped): the route's answer to the team 2FA rule (Round 2 #28: the
     * refusal check `isOrganizationMfaRequired`, the error boundary's retryable loader of the 2FA
     * screen, `StatusMood`'s `copy` — the screen and its words load on demand; 1,011 B); the
     * Settings warm-up starting the Back record of closing Settings (#5: `SettingsModalLazy`; the
     * record itself loads with the Settings chunk; 211 B); `can_manage` on the API-key contract
     * (#29, 70 B); the "Skipped" step word (#3, 23 B). The new refusals' words (#22, #27, #29)
     * live in the lazy `settings` namespace. Measured 250.22–250.24 kB across rebuilds.
     *
     * 250.7 kB (the npm-non-major dependency group of 2026-12-20, library code only): built side
     * by side with `pnpm build --defaults`, main measured 250,227 B and the bump 250,610 B
     * (+383 B gzipped), all of it in the `boot` chunk (`vendor`, `zod` and `query` byte-identical).
     * i18next 27.2.11 → 27.2.12 adds a format/nesting splitter (+341 B: the bump with i18next held
     * at 27.2.11 measured 250,249 B); the other 20 bumps add about 22 B.
     *
     * 251 kB (iterations/fix-partly-fixed-bugs-final-2026-12-23-ffur, decision D8): built side by
     * side with `pnpm build --defaults`, main measured 250.69 kB, 10 B under. The entry adds the
     * no-match route's one lazy call for the old email links (bug 30; its table and rule load only
     * there) and `cn()`'s rule for the named layers (Round 3 bug 5). Measured 250.83 kB.
     *
     * Within 251 kB, no raise (iterations/fix-lane-fifteen-edge-cases-2026-12-23-ayen, decision D16):
     * built side by side with no env file and no ambient VITE_ variable, the
     * first paint grows by 97 B gzipped, all in `boot`: the English "Show Getting started" menu words
     * (#31, 51 B), the names of the two new shared lazy chunks (24 B) and a second workspace switch
     * joining the first (#27, 22 B). Already taken out: the menu item's icon (it uses one the first
     * paint holds) and its key constant. Measured 250.93 kB with bug 30's above.
     */
    limit: '251 kB',
    gzip: true,
  },
  ...(cssPaths.length
    ? [
        {
          name: 'Initial CSS',
          path: cssPaths,
          /*
           * The budget is a declared exemption from the ratchet rule above: the default look
           * is first paint by definition, and Tailwind emits a source file's classes whether
           * or not anything mounts it, so the cost lands with the files, not with their first
           * screen. Lower it again as soon as anything here can leave the first paint.
           *
           * What keeps it small:
           * - `src/index.css` scopes Tailwind's scan to `src/` (`source('../src')`, tests
           *   excluded); `build:check` trips if it ever widens, because class-shaped strings
           *   in docs, agent-os skills, tooling fixtures and E2E specs would be emitted.
           * - Primitives no screen composes are removed (knip's pass), not left to ship.
           * - One-off styles live in the lazy stylesheet of their own feature.
           * - `pnpm perf:routes`' `cssKb` keeps its own pin, re-pinned only with a row in
           *   tests/performance/README.md → Re-pins.
           *
           * 37.6 kB from the v4 launch (iterations/launch-2026-12-12-ntwn, decision D154): the
           * new default look replaced the old one and measured 37.4 kB with no unused source
           * left (knip clean, no scan leak). The way back under is splitting lazy areas'
           * only-theirs classes (Settings ~1.75 kB, automations ~1.97 kB) into their chunks —
           * see the iteration's follow-ups. 38.4 kB (D169) once the accessibility pass and the
           * E2E fixes landed: focus rings where outline-none hid them, the menu roles and the
           * status overlay measured 38.29 kB. 40.2 kB (D171) after the side-by-side fidelity
           * pass rebuilt billing, the builder preview, the broadcast editor and the connect
           * stages to the prototype: measured 40.01 kB. 41.4 kB (D173) after the second fidelity
           * round (shared confirm/sheet/switch/focus look, audience filters and bulk tags, the
           * connect results): measured 41.23 kB. 42.4 kB (D177) after the third round (pastel
           * fills in dark mode, keyboard-only focus ring, empty-state tile, bulk-bar card, notice
           * cards): measured 41.98 kB. 43.2 kB (D180) after the fourth round (lilac code boxes,
           * floating bulk bar, focus-on-open ring, record-sheet snap padding, settings chips):
           * measured 42.66 kB. 44 kB (D182) after the fifth round (DataTable header and phone
           * cards, field focus outline, status filter rows, builder section frame): measured
           * 43.51 kB. 44.8 kB (D184) after the sixth round (named tile gradient and Instagram tokens,
           * lilac tone, filter triggers, phone settings list): measured 44.15 kB. 45.6 kB after the
           * ditto pass (iterations/fix-design-ditto-2026-12-17-elbe: builder option cards, themed
           * pickers, popup frames, load-more rows): measured 44.81 kB. 45.7 kB for
           * the one layer order (iterations/fix-partly-fixed-bugs-final-2026-12-23-ffur, D8): main
           * measured 45.59 kB, 10 B under, and the named `z-*` utilities 45.62 kB. The per-area
           * split above is still the way back under.
           */
          limit: '45.7 kB',
          gzip: true,
        },
      ]
    : []),
];

const configPath = path.join(root, '.size-limit.generated.json');
writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);

const args = ['size-limit', '--config', configPath];
if (commandLine.json === true) args.push('--json');

execFileSync('pnpm', args, { cwd: root, stdio: 'inherit' });
