import { describe, expect, it } from 'vitest';

type Tree = { [key: string]: string | Tree };

const packs = import.meta.glob<Tree>('/src/locales/*/automations.json', {
  eager: true,
  import: 'default',
});

/** Every string of a pack by its dotted key. */
function stringsOf(tree: Tree, path = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]): [string, string][] =>
    typeof value === 'string'
      ? [[`${path}${key}`, value]]
      : stringsOf(value, `${path}${key}.`),
  );
}

const placeholdersOf = (text: string) =>
  [...text.matchAll(/{{\s*(\w+)/g)].map(([, name]) => name).sort();

/** The key without its plural ending, as English names it. */
const baseOf = (key: string) => key.replace(/_(zero|one|two|few|many|other)$/, '');

const english = new Map(
  stringsOf(packs['/src/locales/en/automations.json'] ?? {}).map(([key, text]) => [
    baseOf(key),
    placeholdersOf(text),
  ]),
);

describe('the paused account’s words (AU-S1)', () => {
  const KEYS = [
    'toast.onAccountPaused',
    'toast.restoredAccountPaused',
    'toast.backfillAccountPaused',
    'confirm.pause.bodyAccountPaused',
    'gettingStarted.step.live.wentLive',
  ];

  it.each(KEYS)('%s is translated in all 11 languages', (key) => {
    const lines = Object.values(packs).map((pack) => new Map(stringsOf(pack)).get(key));
    expect(lines).toHaveLength(11);
    expect(lines).not.toContain(undefined);
    expect(new Set(lines).size).toBe(11);
  });
});

describe('automations.json in every language', () => {
  it.each(Object.entries(packs))('%s says every value English says', (_path, pack) => {
    const missing = stringsOf(pack).filter(([key, text]) => {
      const said = placeholdersOf(text);
      // A singular may spell its number ("one automation").
      return (english.get(baseOf(key)) ?? []).some(
        (name) => name !== 'count' && !said.includes(name),
      );
    });
    expect(missing).toEqual([]);
  });
});
