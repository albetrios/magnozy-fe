import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

import { cn } from './utils.ts';

/**
 * One layer order (`--z-index-*` in `src/index.css`, docs/reference/design.md › Layer order).
 * The phone's open chat once took a number of its own above every popover and dialog, so whatever
 * opened from the chat opened behind it (Round 3 bug 5). Nothing takes a number of its own now.
 */
const SRC = join(import.meta.dirname, '..');
const css = readFileSync(join(SRC, 'index.css'), 'utf8');

/** The order the app stands on, bottom to top. */
const LAYERS = [
  'bar',
  'shell',
  'page',
  'thread',
  'overlay',
  'alert',
  'cover',
  'confetti',
  'tray',
  'coach-target',
  'tip',
  'toast',
] as const;

/** The highest plain step a component may order its own parts with (`z-1` … `z-20`). */
const HIGHEST_LOCAL_STEP = 20;

const layers = new Map(
  [...css.matchAll(/--z-index-([a-z-]+):\s*(\d+);/g)].map((match) => [
    match[1],
    Number(match[2]),
  ]),
);
const layerOf = (name: (typeof LAYERS)[number]) => layers.get(name) ?? Number.NaN;

/** Every source and stylesheet under `src/`, tests aside; the vendored primitives included. */
function sourceFiles(directory = SRC): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(?:css|tsx?)$/.test(entry.name) && !entry.name.includes('.test.')
      ? [path]
      : [];
  });
}

/** The z-index numbers a source writes by hand instead of naming a layer. */
function rawLayers(source: string): string[] {
  const steps = [...source.matchAll(/(?<![\w-])z-(\d+)\b/g)].filter(
    (match) => Number(match[1]) > HIGHEST_LOCAL_STEP,
  );
  return [
    ...steps,
    // An arbitrary value or variable: `z-[55]`, `z-[calc(…)]`, `z-(--mine)`.
    ...source.matchAll(/(?<![\w-])z-(?:\[[^\]\s]+\]|\([^)\s]+\))/g),
    // A declaration or a style object: `z-index: 55`, `zIndex: 55`.
    ...source.matchAll(/(?<![\w-])(?:z-index|zIndex):\s*['"]?[1-9]\d*/g),
  ].map((match) => match[0]);
}

describe('the layer order', () => {
  it('is declared bottom to top, each layer on a number of its own', () => {
    const bottomToTop = [...layers].sort(([, one], [, other]) => one - other);
    expect(bottomToTop.map(([name]) => name)).toEqual([...LAYERS]);
    expect(new Set(layers.values()).size).toBe(LAYERS.length);
  });

  it('puts whatever opens from the phone chat above it, and the chat above the page', () => {
    expect(layerOf('thread')).toBeGreaterThan(layerOf('page'));
    expect(layerOf('overlay')).toBeGreaterThan(layerOf('thread'));
    expect(layerOf('toast')).toBeGreaterThan(layerOf('overlay'));
  });

  it('is the only source of a layer: no file writes its own number', () => {
    const offenders = sourceFiles().flatMap((file) =>
      rawLayers(readFileSync(file, 'utf8')).map(
        (raw) => `${relative(SRC, file)}: ${raw}`,
      ),
    );
    expect(offenders).toEqual([]);
  });

  it.each([
    ['max-md:z-[55]', ['z-[55]']],
    ['fixed inset-0 z-50 flex', ['z-50']],
    ['z-(--mine)', ['z-(--mine)']],
    ['z-index: 40;', ['z-index: 40']],
    ['style={{ zIndex: 70 }}', ['zIndex: 70']],
    ['z-overlay z-20 -z-1 @apply z-shell; z-index: -1', []],
  ])('reads %j as %j', (source, raw) => {
    expect(rawLayers(source)).toEqual(raw);
  });

  /** The class list on the element a primitive or the chat draws, by the file that draws it. */
  it.each([
    ['shared/components/ui/dialog.tsx', 2],
    ['shared/components/ui/sheet.tsx', 2],
    ['shared/components/ui/drawer.tsx', 2],
    ['shared/components/ui/popover.tsx', 1],
    ['shared/components/ui/dropdown-menu.tsx', 2],
    ['shared/components/ui/select.tsx', 1],
    ['shared/components/ui/hover-card.tsx', 1],
    ['shared/components/ui/tooltip.tsx', 1],
    ['shared/components/ConfirmDialog/confirm-panel.tsx', 2],
    ['shared/components/CommandPalette/CommandPaletteShell.tsx', 2],
  ])('draws every surface of %s on the overlay layer', (file, surfaces) => {
    const source = readFileSync(join(SRC, file), 'utf8');
    expect(source.match(/(?<=[\s'"])z-overlay(?=[\s'"])/g)).toHaveLength(surfaces);
  });

  it('merges like any z-index: the last one wins', () => {
    expect(cn('fixed z-50', 'z-overlay')).toBe('fixed z-overlay');
    expect(cn('z-overlay', 'z-50')).toBe('z-50');
    for (const layer of LAYERS) {
      expect(cn('z-10', `z-${layer}`)).toBe(`z-${layer}`);
      expect(cn(`z-${layer}`, 'z-10')).toBe('z-10');
    }
    expect(cn('z-page', 'max-md:z-overlay')).toBe('z-page max-md:z-overlay');
  });
});
