import { describe, expect, it } from 'vitest';

import {
  closesByGoingBack,
  recordHistoryEntry,
  type SettingsReturnLocation,
} from './settings-return.ts';

const at = (
  index: number,
  href: { pathname?: string; searchStr?: string; hash?: string } = {},
): SettingsReturnLocation => ({
  pathname: href.pathname ?? '/organization/acme/automations',
  searchStr: href.searchStr ?? '',
  hash: href.hash ?? '',
  state: { __TSR_index: index },
});

const SETTINGS = { hash: 'settings/account/appearance' };

describe('settings-return', () => {
  it('goes Back when the entry before is this page without Settings (an in-app opener)', () => {
    const history = {};
    recordHistoryEntry(history, at(3));
    recordHistoryEntry(history, at(4, SETTINGS));
    expect(closesByGoingBack(history, at(4, SETTINGS))).toBe(true);
  });

  it('stays when the entry before is another page (a pasted link, Round 2 #5)', () => {
    const history = {};
    recordHistoryEntry(history, at(3, { pathname: '/organization/acme/inbox/cnv_1' }));
    recordHistoryEntry(history, at(4, SETTINGS));
    expect(closesByGoingBack(history, at(4, SETTINGS))).toBe(false);
  });

  it('stays when the page before differs only in its search', () => {
    const history = {};
    recordHistoryEntry(history, at(3, { searchStr: '?status=paused' }));
    expect(closesByGoingBack(history, at(4, SETTINGS))).toBe(false);
  });

  it('stays when Settings was already open on the entry before', () => {
    const history = {};
    recordHistoryEntry(history, at(3, SETTINGS));
    expect(closesByGoingBack(history, at(4, SETTINGS))).toBe(false);
  });

  it('stays on the first entry and on an entry from before a reload', () => {
    const history = {};
    expect(closesByGoingBack(history, at(0, SETTINGS))).toBe(false);
    expect(closesByGoingBack(history, at(7, SETTINGS))).toBe(false);
  });

  it('reads what an entry shows now, not what it showed before', () => {
    const history = {};
    recordHistoryEntry(history, at(3, { pathname: '/organization/acme/inbox' }));
    // Back to 2, then a new page replaces entry 3 and everything after it.
    recordHistoryEntry(history, at(3));
    expect(closesByGoingBack(history, at(4, SETTINGS))).toBe(true);
  });

  it('keeps one record per history', () => {
    const tab = {};
    recordHistoryEntry(tab, at(3));
    expect(closesByGoingBack({}, at(4, SETTINGS))).toBe(false);
  });
});
