import { describe, expect, it } from 'vitest';

import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import app from '@/locales/en/app.json';

import { ROOM_TOOLBAR_KEYS, ROOM_TOOLBAR_NS, roomToolbarTestIds } from './index.ts';

describe('RoomToolbar group', () => {
  it('keeps its copy in the organization shell namespace', () => {
    expect(ROOM_TOOLBAR_NS).toBe(I18N_NAMESPACES.app);
  });

  it('names a key for every string it renders, each present in English', () => {
    for (const key of Object.values(ROOM_TOOLBAR_KEYS)) {
      const [group, leaf] = key.split('.') as [string, string];
      expect((app as Record<string, Record<string, string>>)[group]?.[leaf]).toBeTruthy();
    }
  });

  it('derives every selector from the section prefix', () => {
    const ids = roomToolbarTestIds('members');
    expect(ids.tabs).toBe('members-tabs');
    expect(ids.tab('all')).toBe('members-tab-all');
    expect(ids.search).toBe('members-search');
  });
});
