import { describe, expect, it } from 'vitest';

import { startOptionOf } from '../../shared/start-catalog.ts';
import type { BuilderValues } from './edit.contracts.ts';
import { valuesFromSeed } from './edit.mapping.ts';
import { blocksSave, goLiveIssues, linkIssue, windowIssue } from './edit.validation.ts';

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
  it('stops an @mention automation first — it waits on Meta (bug 49)', () => {
    const issues = goLiveIssues(values({ triggerType: 'mention' }), NOW);
    expect(issues[0]).toEqual({ key: 'notOffered', step: 'trigger' });
    expect(goLiveIssues(values(), NOW).some((issue) => issue.key === 'notOffered')).toBe(
      false,
    );
  });
  it('names a switched-on part the plan lacks, so it is never "Ready" (AU-L3)', () => {
    const locks = new Set(['email_ask', 'phone_ask', 'reply_like_person'] as const);
    expect(goLiveIssues(values({ emailOn: true }), NOW, locks)).toEqual([
      { key: 'planEmail', step: 'collect' },
    ]);
    expect(goLiveIssues(values({ phoneOn: true }), NOW, locks)).toEqual([
      { key: 'planPhone', step: 'collect' },
    ]);
    expect(
      goLiveIssues(
        values({ publicReplyOn: true, humanOn: true, publicReplies: ['a', 'b', 'c'] }),
        NOW,
        locks,
      ),
    ).toEqual([{ key: 'planHuman', step: 'publicReply' }]);
  });
  it('leaves a locked part that is off, hidden or in the plan alone (AU-L3)', () => {
    const locks = new Set(['email_ask', 'reply_like_person'] as const);
    expect(goLiveIssues(values(), NOW, locks)).toEqual([]);
    expect(goLiveIssues(values({ emailOn: true }), NOW, new Set())).toEqual([]);
    // A live comment has no public reply step: its saved switch is never sent.
    expect(
      goLiveIssues(
        values({ triggerType: 'live_comment', publicReplyOn: true, humanOn: true }),
        NOW,
        locks,
      ),
    ).toEqual([]);
    expect(blocksSave({ key: 'planEmail', step: 'collect' })).toBe(false);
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

  // magnozy-be counts a text message without buttons in UTF-8 bytes (1,000) and one with
  // buttons in characters (640) — a Gujarati letter is one character but three bytes.
  describe('message text length, in the units magnozy-be counts', () => {
    const textMessage = (text: string, withButton = false): BuilderValues['messages'] => [
      {
        kind: 'text',
        id: 'm',
        text,
        links: withButton ? [{ title: 'Go', url: 'https://a.com' }] : [],
        waitMinutes: 0,
      },
    ];
    const keysFor = (messages: BuilderValues['messages']) =>
      goLiveIssues(values({ messages }), NOW).map((issue) => issue.key);

    it('refuses 400 × ક without buttons — 1,200 bytes', () => {
      expect(keysFor(textMessage('ક'.repeat(400)))).toContain('messageLong');
    });

    it('passes 333 × ક without buttons — 999 bytes', () => {
      expect(keysFor(textMessage('ક'.repeat(333)))).not.toContain('messageLong');
    });

    it('still counts characters with a button — 640 passes, 641 does not', () => {
      expect(keysFor(textMessage('ક'.repeat(640), true))).not.toContain('messageButtons');
      expect(keysFor(textMessage('ક'.repeat(641), true))).toContain('messageButtons');
    });
  });

  it('refuses a post ID that is not a number, only while one post is asked for (#20)', () => {
    const link = 'https://www.instagram.com/p/C1abc/';
    const where = (over: Partial<BuilderValues>) =>
      goLiveIssues(values(over), NOW).filter((issue) => issue.step === 'where');
    expect(where({ targetScope: 'specific', targetMediaId: link })).toEqual([
      { key: 'postId', step: 'where' },
    ]);
    expect(where({ targetScope: 'specific', targetMediaId: '178 90' })[0]?.key).toBe(
      'postId',
    );
    expect(where({ targetScope: 'specific', targetMediaId: ' 17890001 ' })).toEqual([]);
    expect(where({ targetScope: 'specific', targetMediaId: '  ' })[0]?.key).toBe('post');
    expect(where({ targetScope: 'any', targetMediaId: link })).toEqual([]);
  });

  it('refuses a story ID that is not a number, only while one story is asked for (#20)', () => {
    const story = (over: Partial<BuilderValues>) =>
      goLiveIssues(values({ triggerType: 'story_reply', ...over }), NOW).filter(
        (issue) => issue.step === 'story',
      );
    expect(story({ targetScope: 'specific', targetStoryId: 'abc' })).toEqual([
      { key: 'storyId', step: 'story' },
    ]);
    expect(story({ targetScope: 'specific', targetStoryId: '17890002' })).toEqual([]);
    expect(story({ targetScope: 'any', targetStoryId: 'abc' })).toEqual([]);
  });

  describe('the starter message needs its link button (#16)', () => {
    const starter = (
      over: Partial<BuilderValues> = {},
      links: { title: string; url: string }[] = [],
      text = "Here's the link you asked for 🎁 Tap the button below to open it.",
    ) =>
      goLiveIssues(
        values({
          messages: [{ kind: 'text', id: 'm', text, links, waitMinutes: 0 }],
          ...over,
        }),
        NOW,
      );

    it('refuses it without one, and passes it with one', () => {
      expect(starter()).toEqual([
        { key: 'starterLink', params: { n: 1 }, step: 'messages' },
      ]);
      expect(starter({}, [{ title: 'Get it', url: 'https://a.com' }])).toEqual([]);
    });

    it('still refuses it with only the first half rewritten, not the owner’s own words', () => {
      const half = starter({}, [], 'Your guide! Tap the button below to open it.');
      expect(half[0]?.key).toBe('starterLink');
      expect(starter({}, [], 'Here is your guide: https://a.com')).toEqual([]);
    });

    it('offers the way out where a comment reply can hold no link', () => {
      expect(starter({ helloOn: false })).toEqual([
        { key: 'starterWords', params: { n: 1 }, step: 'messages' },
      ]);
    });
  });

  describe('the ready-made hello and follow request need their link (#24)', () => {
    const HELLO =
      "Hey there! So happy you're here — thanks for your interest 👋\nTap below and I'll send the link in a sec ✨";
    const button = { title: 'Send me the link', action: 'next' as const, url: '' };
    const message = (text = 'My own words', url = '') => ({
      kind: 'text' as const,
      id: 'm',
      text,
      links: url ? [{ title: 'Get it', url }] : [],
      waitMinutes: 0,
    });
    const issues = (over: Partial<BuilderValues> = {}) =>
      goLiveIssues(
        values({
          helloOn: true,
          helloText: HELLO,
          helloButtons: [button],
          followOn: false,
          messages: [message()],
          ...over,
        }),
        NOW,
      );
    const helloLink = { key: 'helloLink', params: { n: 1 }, step: 'messages' };

    it('refuses the hello while no message has a link', () => {
      expect(issues()).toEqual([helloLink]);
      expect(issues({ helloText: 'Welcome!' })).toEqual([helloLink]);
      expect(issues({ helloButtons: [{ ...button, title: 'Yes' }] })).toEqual([
        helloLink,
      ]);
    });

    it('passes it with a link button or a typed link, in any message', () => {
      expect(issues({ messages: [message('Here', 'https://a.com')] })).toEqual([]);
      expect(issues({ messages: [message('Here: https://a.com')] })).toEqual([]);
      expect(issues({ messages: [message(), message('And https://a.com')] })).toEqual([]);
    });

    it('leaves the owner’s own hello, and one that is off or hidden, alone', () => {
      const own = { helloText: 'Welcome!', helloButtons: [{ ...button, title: 'Yes' }] };
      expect(issues(own)).toEqual([]);
      expect(issues({ helloOn: false })).toEqual([]);
      expect(issues({ triggerType: 'story_mention' })).toEqual([]);
    });

    it('refuses the ready-made follow request the same way', () => {
      const follow = {
        helloOn: false,
        followOn: true,
        followText: 'Follow us first to unlock the link 👀',
      };
      // A comment reply without the hello takes no link button: no message to open a box for.
      expect(issues(follow)).toEqual([{ key: 'followLink', step: 'messages' }]);
      expect(issues({ ...follow, triggerType: 'story_mention' })).toEqual([
        { key: 'followLink', params: { n: 1 }, step: 'messages' },
      ]);
      expect(issues({ ...follow, messages: [message('https://a.com')] })).toEqual([]);
      expect(issues({ ...follow, followText: 'Follow us first' })).toEqual([]);
    });

    it('names no message to add a link to when the first is no text', () => {
      const kept = (raw: Record<string, unknown>) => ({
        kind: 'kept' as const,
        id: 'k',
        raw,
        label: 'cards',
      });
      expect(issues({ messages: [kept({ kind: 'image' })] })).toEqual([
        { key: 'helloLink', step: 'messages' },
      ]);
      const cards = { kind: 'cards', cards: [{ title: 'Guide', url: 'https://a.com' }] };
      expect(issues({ messages: [kept(cards)] })).toEqual([]);
    });

    it('asks for the starter message’s link first, and only once', () => {
      const starter = message('Tap the button below to open it.');
      expect(issues({ messages: [starter] })).toEqual([
        { key: 'starterLink', params: { n: 1 }, step: 'messages' },
      ]);
    });
  });
});
