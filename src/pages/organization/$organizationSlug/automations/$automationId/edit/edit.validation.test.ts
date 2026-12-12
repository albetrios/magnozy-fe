import { describe, expect, it } from 'vitest';

import { startOptionOf } from '../../shared/start-catalog.ts';
import type { BuilderValues } from './edit.contracts.ts';
import { valuesFromSeed } from './edit.mapping.ts';
import { goLiveIssues, linkIssue, windowIssue } from './edit.validation.ts';

const NOW = new Date('2026-12-12T10:00:00').getTime();

const copy = {
  helloText: 'Hi',
  helloButton: 'Send it',
  followText: 'Follow',
  followVisit: 'Visit',
  followConfirm: 'Done',
  emailWording: 'Email?',
  phoneWording: 'Phone?',
  message: 'Here it is',
  publicReplies: ['a', 'b', 'c'],
  starterQuestions: ['Prices?'],
};

const values = (over: Partial<BuilderValues> = {}): BuilderValues => {
  const seed = startOptionOf('comment')?.seed;
  if (!seed) throw new Error('missing seed');
  return { ...valuesFromSeed(seed, copy), name: 'Guide', keywords: ['guide'], ...over };
};

describe('windowIssue — the four date-window rules', () => {
  const window = (start: string, end: string) => ({
    windowOn: true,
    windowStart: start,
    windowEnd: end,
  });
  it('needs both dates', () => {
    expect(windowIssue(window('2026-12-13T10:00', ''), NOW)).toBe('windowBoth');
  });
  it('needs the start before the end', () => {
    expect(windowIssue(window('2026-12-14T10:00', '2026-12-13T10:00'), NOW)).toBe(
      'windowOrder',
    );
  });
  it('needs at least an hour', () => {
    expect(windowIssue(window('2026-12-13T10:00', '2026-12-13T10:30'), NOW)).toBe(
      'windowShort',
    );
  });
  it('refuses a window that has ended', () => {
    expect(windowIssue(window('2026-12-01T10:00', '2026-12-02T10:00'), NOW)).toBe(
      'windowEnded',
    );
  });
  it('passes a good window, or none', () => {
    expect(windowIssue(window('2026-12-13T10:00', '2026-12-14T10:00'), NOW)).toBeNull();
    expect(
      windowIssue({ windowOn: false, windowStart: '', windowEnd: '' }, NOW),
    ).toBeNull();
  });
});

describe('linkIssue (D36)', () => {
  it('needs https', () => {
    expect(linkIssue({ title: 'Shop', url: 'www.a.com' })).toBe('https');
    expect(linkIssue({ title: 'Shop', url: 'https://a.com' })).toBeNull();
  });
  it('needs text and an address', () => {
    expect(linkIssue({ title: '', url: 'https://a.com' })).toBe('link');
    expect(linkIssue({ title: 'Shop', url: '' })).toBe('link');
  });
});

describe('goLiveIssues', () => {
  it('passes a complete comment automation', () => {
    expect(goLiveIssues(values(), NOW)).toEqual([]);
  });
  it('asks for a name first', () => {
    expect(goLiveIssues(values({ name: ' ' }), NOW)[0]?.key).toBe('name');
  });
  it('asks for keywords unless answering anything', () => {
    expect(goLiveIssues(values({ keywords: [] }), NOW)[0]?.key).toBe('keywords');
    expect(goLiveIssues(values({ keywords: [], answersAnything: true }), NOW)).toEqual(
      [],
    );
  });
  it('asks for a post for one post', () => {
    expect(goLiveIssues(values({ targetScope: 'specific' }), NOW)[0]?.key).toBe('post');
  });
  it('limits comment replies without hello to one plain message', () => {
    const issues = goLiveIssues(
      values({
        helloOn: false,
        messages: [
          {
            kind: 'text',
            id: 'm',
            text: 'x',
            links: [{ title: 'Go', url: 'https://a.com' }],
            waitMinutes: 0,
          },
        ],
      }),
      NOW,
    );
    expect(issues.map((issue) => issue.key)).toContain('commentPlain');
  });
});
