import { describe, expect, it } from 'vitest';

const automations = import.meta.glob<{ gettingStarted: { hidden: string } }>(
  '../../../locales/*/automations.json',
  { eager: true, import: 'default' },
);
const layout = import.meta.glob<{ app: { shell: { showGettingStarted: string } } }>(
  '../../../locales/*/layout.json',
  { eager: true, import: 'default' },
);

describe('the toast after hiding "Getting started" (#31)', () => {
  it.each(Object.keys(automations))(
    '%s names the menu item that brings it back',
    (path) => {
      const label =
        layout[path.replace('automations.json', 'layout.json')]?.app.shell
          .showGettingStarted;
      expect(label).toBeTruthy();
      expect(automations[path]?.gettingStarted.hidden).toContain(label);
      expect(automations[path]?.gettingStarted.hidden).not.toMatch(/\bin Help\b/);
    },
  );
});
