import { describe, expect, it } from 'vitest';

import {
  agoOf,
  canAnswerMissedComments,
  emptyReason,
  filterRows,
  heroNumbers,
  ideasFor,
  statusCounts,
  tappedPercentOf,
  toggleActionOf,
} from './automations.model.ts';
import type { AutomationRow } from './shared/automation-contracts.ts';

const row = (over: Partial<AutomationRow>): AutomationRow => ({
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 10,
  tappedPercent: 50,
  followersCount: 0,
  messagesCount: 0,
  keywords: [],
  firstMessage: null,
  firstButtonTitle: null,
  messageCount: 0,
  lastTriggeredAt: null,
  updatedAt: '2026-12-01T00:00:00Z',
  createdAt: '2026-12-01T00:00:00Z',
  ...over,
});

const rows = [
  row({ id: 'a' }),
  row({ id: 'b', status: 'draft', health: null, name: 'Price list' }),
  row({ id: 'c', health: 'stopped' }),
  row({ id: 'd', status: 'paused', health: null }),
];

const NOW = Date.parse('2026-12-23T12:00:00Z');
const OPEN = { accountPaused: false, now: NOW };
const PAUSED = { accountPaused: true, now: NOW };

describe('automations model', () => {
  it('counts each display status, Stopped apart from Live', () => {
    expect(statusCounts(rows, OPEN)).toEqual({
      all: 4,
      live: 1,
      notAnswering: 0,
      paused: 1,
      draft: 1,
      stopped: 1,
    });
  });

  it('filters by status, health and name', () => {
    const ids = (search: Parameters<typeof filterRows>[1]) =>
      filterRows(rows, search, OPEN).map((r) => r.id);
    expect(ids({ status: 'stopped' })).toEqual(['c']);
    expect(ids({ health: 'healthy' })).toEqual(['a']);
    expect(ids({ q: 'PRICE' })).toEqual(['b']);
  });

  it('names the empty state', () => {
    expect(emptyReason(0, 0, {})).toBe('fresh');
    expect(emptyReason(4, 0, { q: 'x' })).toBe('search');
    expect(emptyReason(4, 0, { status: 'paused' })).toBe('paused');
    expect(emptyReason(4, 0, { health: 'degraded' })).toBe('health');
    expect(emptyReason(4, 2, {})).toBeNull();
    // Live ones exist, all held back: never "Nothing is live yet".
    expect(emptyReason(4, 0, { status: 'live' }, 2)).toBe('heldBack');
    expect(emptyReason(4, 0, { status: 'live' }, 0)).toBe('live');
    expect(emptyReason(4, 0, { status: 'live', q: 'x' }, 2)).toBe('search');
  });

  it('adds up the hero numbers', () => {
    expect(heroNumbers(rows, OPEN)).toEqual({
      live: 1,
      stopped: 1,
      heldBack: 0,
      runs: 40,
    });
  });

  it('lists a live row outside its dates under Not answering, and never counts it (AU-L2)', () => {
    const dated = [
      row({ id: 'open' }),
      row({ id: 'ended', windowEndsAt: '2026-12-23T11:59:00Z' }),
      row({ id: 'later', windowStartsAt: '2026-12-23T12:01:00Z' }),
    ];
    expect(statusCounts(dated, OPEN)).toMatchObject({ live: 1, notAnswering: 2 });
    expect(filterRows(dated, { status: 'live' }, OPEN).map((r) => r.id)).toEqual([
      'open',
    ]);
    expect(filterRows(dated, { status: 'notAnswering' }, OPEN).map((r) => r.id)).toEqual([
      'ended',
      'later',
    ]);
    expect(heroNumbers(dated, OPEN)).toMatchObject({ live: 1, heldBack: 2 });
  });

  it('counts an automation Instagram’s refusals stopped as stopped, whatever its health (#25, #32)', () => {
    const refused = [
      row({ id: 'e', stoppedReason: 'bad_text' }),
      row({ id: 'f', health: 'degraded', stoppedReason: 'bad_text' }),
      row({ id: 'g', status: 'paused', health: null, stoppedReason: 'bad_text' }),
    ];
    expect(heroNumbers(refused, OPEN)).toMatchObject({ live: 0, stopped: 2, runs: 30 });
    expect(filterRows(refused, { status: 'stopped' }, OPEN).map((r) => r.id)).toEqual([
      'e',
      'f',
    ]);
    expect(filterRows(refused, { status: 'live' }, OPEN)).toEqual([]);
  });

  it('counts nothing as answering while the account is paused (AU-S1)', () => {
    expect(heroNumbers(rows, PAUSED)).toEqual({
      live: 0,
      stopped: 1,
      heldBack: 1,
      runs: 40,
    });
    expect(statusCounts(rows, PAUSED)).toMatchObject({
      live: 0,
      notAnswering: 1,
      paused: 1,
      draft: 1,
      stopped: 1,
    });
  });
});

describe('row helpers', () => {
  it('picks the toggle per status', () => {
    expect(toggleActionOf({ status: 'live' })).toBe('pause');
    expect(toggleActionOf({ status: 'paused' })).toBe('resume');
    expect(toggleActionOf({ status: 'draft' })).toBe('goLive');
  });

  it('shows tapped only for a live row that has run', () => {
    expect(tappedPercentOf({ status: 'live', runsStarted: 4, tappedPercent: 50.4 })).toBe(
      50,
    );
    expect(
      tappedPercentOf({ status: 'paused', runsStarted: 4, tappedPercent: 50 }),
    ).toBeNull();
    expect(
      tappedPercentOf({ status: 'live', runsStarted: 0, tappedPercent: 50 }),
    ).toBeNull();
  });
});

describe('agoOf', () => {
  const now = Date.parse('2026-12-13T12:00:00Z');
  it('counts whole minutes, hours and days', () => {
    expect(agoOf('2026-12-13T11:59:40Z', now)).toEqual({ unit: 'now', value: 0 });
    expect(agoOf('2026-12-13T11:50:00Z', now)).toEqual({ unit: 'minutes', value: 10 });
    expect(agoOf('2026-12-13T09:00:00Z', now)).toEqual({ unit: 'hours', value: 3 });
    expect(agoOf('2026-12-10T12:00:00Z', now)).toEqual({ unit: 'days', value: 3 });
  });
  it('treats an unreadable date as now', () => {
    expect(agoOf('not a date', now)).toEqual({ unit: 'now', value: 0 });
  });
});

describe('ideasFor', () => {
  it('keeps up to three of the suggested ways to start, in priority order', () => {
    expect(
      ideasFor(['comment', 'story_mention', 'ref_link', 'default_reply', 'tag_added']),
    ).toEqual(['default_reply', 'story_mention', 'ref_link']);
  });

  it('suggests nothing when magnozy-be suggests nothing', () => {
    expect(ideasFor([])).toEqual([]);
  });
});

describe('canAnswerMissedComments', () => {
  it('offers it on live comment and ad-comment automations only', () => {
    expect(canAnswerMissedComments(row({}))).toBe(true);
    expect(canAnswerMissedComments(row({ triggerType: 'ad_comment' }))).toBe(true);
    expect(canAnswerMissedComments(row({ triggerType: 'live_comment' }))).toBe(false);
    expect(canAnswerMissedComments(row({ triggerType: 'dm_keyword' }))).toBe(false);
    expect(canAnswerMissedComments(row({ status: 'draft' }))).toBe(false);
    expect(canAnswerMissedComments(row({ status: 'paused' }))).toBe(false);
    expect(canAnswerMissedComments(row({ stoppedReason: 'bad_text' }))).toBe(false);
  });
});
