import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AutomationRow } from '../../shared/automation-contracts.ts';
import {
  allowWrite,
  answerMissedRefusalKey,
  needsKeywordCheck,
  useRowActions,
} from './useRowActions.ts';

/** What the detail read answers: the words, the hello and the messages. */
const content = vi.hoisted(() =>
  vi.fn(() =>
    Promise.resolve({
      keywords: ['guide'],
      helloOn: false,
      messages: [{ text: 'Hi' as string | null, hasLink: false }],
    }),
  ),
);
const goLiveCall = vi.hoisted(() => vi.fn(async (): Promise<string[]> => []));
const openBackfill = vi.hoisted(() => vi.fn());
const startBackfill = vi.hoisted(() => vi.fn());
vi.mock('../../shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getAutomationContent: content,
  goLiveAutomation: goLiveCall,
  getOpenAutomationBackfill: openBackfill,
  startAutomationBackfill: startBackfill,
}));

const planLocks = vi.hoisted(() => vi.fn<() => Promise<ReadonlySet<string>>>());
vi.mock('../../shared/hooks/usePlanLocks/index.ts', () => ({
  useFetchPlanLocks: () => planLocks,
}));

const toast = vi.hoisted(() => ({
  info: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  undo: vi.fn(),
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: toast }));

const row: AutomationRow = {
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 0,
  tappedPercent: null,
  followersCount: 0,
  messagesCount: 0,
  keywords: [],
  firstMessage: null,
  firstButtonTitle: null,
  messageCount: 0,
  postId: null,
  lastTriggeredAt: null,
  updatedAt: '2026-12-12T00:00:00Z',
  createdAt: '2026-12-12T00:00:00Z',
};

function createQueryWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('allowWrite', () => {
  it('calls the denied toast for a viewer', () => {
    const denied = vi.fn();
    expect(allowWrite(false, denied)).toBe(false);
    expect(denied).toHaveBeenCalled();
    expect(allowWrite(true, denied)).toBe(true);
  });
});

describe('needsKeywordCheck', () => {
  it('checks keyword drafts only', () => {
    expect(needsKeywordCheck({ ...row, status: 'draft' })).toBe(true);
    expect(needsKeywordCheck({ ...row, status: 'draft', answersAnything: true })).toBe(
      false,
    );
    expect(
      needsKeywordCheck({ ...row, status: 'draft', triggerType: 'story_mention' }),
    ).toBe(false);
    expect(needsKeywordCheck(row)).toBe(false);
  });
});

describe('useRowActions', () => {
  it('asks to pause a live row with follow-ups kept', async () => {
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: true,
          canWrite: true,
          canDelete: true,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    await act(() => result.current.askToggle(row));
    expect(result.current.pending?.kind).toBe('pause');
    expect(result.current.keepFollowUps).toBe(true);
  });

  it("says a keyword-less draft can't go live yet", async () => {
    content.mockResolvedValueOnce({ keywords: [], helloOn: false, messages: [] });
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: true,
          canWrite: true,
          canDelete: true,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    await act(() => result.current.askToggle({ ...row, status: 'draft', health: null }));
    expect(result.current.pending?.kind).toBe('notReady');
  });

  it.each([
    ['still refused: says why instead of promising answers', 'bad_text', 'notReady'],
    ['edited since, the reason cleared: resumes', null, 'resume'],
  ])(
    'a paused row Instagram’s refusals stopped, %s (#25)',
    async (_case, reason, kind) => {
      content.mockResolvedValueOnce({
        keywords: ['guide'],
        helloOn: false,
        messages: [],
        stoppedReason: reason,
      });
      const { result } = renderHook(() => useRowActions(writer), {
        wrapper: createQueryWrapper(),
      });
      // The row may be older than the automation: what counts is the fresh read.
      await act(() =>
        result.current.askToggle({ ...row, status: 'paused', stoppedReason: 'bad_text' }),
      );
      const pending = result.current.pending;
      expect(pending?.kind).toBe(kind);
      if (pending?.kind === 'notReady')
        expect(pending.problems[0]?.message).toMatch(/refused its text/);
    },
  );

  it("opens can't go live yet after magnozy-be refuses, once the confirm has closed", async () => {
    const { HttpError } = await import('@/shared/errors/HttpError.ts');
    goLiveCall.mockRejectedValueOnce(
      new HttpError('not ready', 409, '/app/automations/aut_1/go-live', 'POST', {
        error: {
          reason: 'automation_not_ready',
          errors: [{ field: 'keywords', message: 'Add at least one trigger word.' }],
        },
      }),
    );
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: true,
          canWrite: true,
          canDelete: true,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    const draft = {
      ...row,
      status: 'draft' as const,
      answersAnything: true,
      health: null,
    };
    await act(() => result.current.askToggle(draft));
    expect(result.current.pending?.kind).toBe('goLive');
    await act(() => result.current.confirm());
    act(() => result.current.close());
    expect(result.current.pending?.kind).toBe('notReady');
    act(() => result.current.close());
    expect(result.current.pending).toBeNull();
  });

  it('keeps a viewer out of the confirm', () => {
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: false,
          canWrite: false,
          canDelete: false,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    act(() => result.current.askDelete(row));
    expect(result.current.pending).toBeNull();
  });
});

const writer = {
  canCreate: true,
  canWrite: true,
  canDelete: true,
  isFirstLive: false,
  openRow: vi.fn(),
};

const backfillRefusal = async (reason: string, status: number) => {
  const { HttpError } = await import('@/shared/errors/HttpError.ts');
  return new HttpError('refused', status, '/app/automations/aut_1/backfills', 'POST', {
    error: { reason },
  });
};

describe('answerMissedRefusalKey', () => {
  it.each([
    ['plan_lacks_feature', 403],
    ['channel_lacks_feature', 422],
    ['permission_not_granted', 409],
    ['automation_not_live', 409],
    ['automation_backfill_not_supported', 422],
    ['automation_backfill_in_progress', 409],
  ])("words %s in the list's own copy", async (reason, status) => {
    expect(answerMissedRefusalKey(await backfillRefusal(reason, status))).toBe(
      `toast.backfillRefused.${reason}`,
    );
  });

  it('leaves any other error to the shared handler', () => {
    expect(answerMissedRefusalKey(new Error('offline'))).toBeNull();
  });
});

describe('useRowActions › Answer missed comments', () => {
  beforeEach(() => {
    openBackfill.mockReset().mockResolvedValue(null);
    startBackfill.mockReset();
    for (const call of Object.values(toast)) call.mockReset();
  });

  it('opens the confirm at 7 days and asks magnozy-be for the days picked', async () => {
    startBackfill.mockResolvedValue({ id: 'abf_1' });
    const { result } = renderHook(() => useRowActions(writer), {
      wrapper: createQueryWrapper(),
    });
    await act(() => result.current.askAnswerMissed(row));
    expect(result.current.pending?.kind).toBe('answerMissed');
    expect(result.current.answerMissedDays).toBe(7);
    act(() => result.current.setAnswerMissedDays(3));
    await act(() => result.current.confirm());
    expect(startBackfill).toHaveBeenCalledWith('aut_1', 3, expect.any(String));
    expect(toast.success).toHaveBeenCalledWith(
      'Checking past comments — replies go out over the next few minutes.',
    );
  });

  it('says nobody is answered yet while the account is paused, started or already running (AU-S1)', async () => {
    const checking =
      'Checking past comments. The account is paused, so nobody is answered until the account is resumed.';
    startBackfill.mockResolvedValue({ id: 'abf_1' });
    const { result } = renderHook(
      () => useRowActions({ ...writer, accountPaused: true }),
      { wrapper: createQueryWrapper() },
    );
    await act(() => result.current.askAnswerMissed(row));
    await act(() => result.current.confirm());
    expect(toast.info).toHaveBeenCalledExactlyOnceWith(checking);
    expect(toast.success).not.toHaveBeenCalled();
    toast.info.mockReset();
    openBackfill.mockResolvedValue({ id: 'abf_1', status: 'reading', automatic: true });
    await act(() => result.current.askAnswerMissed(row));
    expect(toast.info).toHaveBeenCalledExactlyOnceWith(checking);
  });

  it('says a check is already running instead of opening the confirm', async () => {
    openBackfill.mockResolvedValue({ id: 'abf_1', status: 'reading', automatic: true });
    const { result } = renderHook(() => useRowActions(writer), {
      wrapper: createQueryWrapper(),
    });
    await act(() => result.current.askAnswerMissed(row));
    expect(result.current.pending).toBeNull();
    expect(toast.info).toHaveBeenCalledWith(
      'Already checking past comments for this automation — replies go out over the next few minutes.',
    );
  });

  it("words a refusal in the list's own copy", async () => {
    startBackfill.mockRejectedValue(await backfillRefusal('automation_not_live', 409));
    const { result } = renderHook(() => useRowActions(writer), {
      wrapper: createQueryWrapper(),
    });
    await act(() => result.current.askAnswerMissed(row));
    await act(() => result.current.confirm());
    expect(toast.error).toHaveBeenCalledWith(
      'Only a live automation can answer missed comments. Go live first, then try again.',
    );
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('gives a viewer the viewer toast and a non-comment automation nothing', async () => {
    const { result } = renderHook(() => useRowActions({ ...writer, canWrite: false }), {
      wrapper: createQueryWrapper(),
    });
    await act(() => result.current.askAnswerMissed(row));
    expect(result.current.pending).toBeNull();
    expect(toast.info).toHaveBeenCalledWith(
      'Viewers can look at automations and audience, but not change anything.',
    );
    toast.info.mockReset();
    await act(() =>
      result.current.askAnswerMissed({ ...row, triggerType: 'live_comment' }),
    );
    expect(result.current.pending).toBeNull();
    expect(toast.info).not.toHaveBeenCalled();
    expect(openBackfill).not.toHaveBeenCalled();
  });
});

describe('useRowActions › the starter message without its link (#16)', () => {
  const starter = {
    text: "Here's the link you asked for 🎁 Tap the button below to open it.",
    hasLink: false,
  };
  const askToggle = async (over: Partial<AutomationRow>) => {
    const { result } = renderHook(() => useRowActions(writer), {
      wrapper: createQueryWrapper(),
    });
    await act(() => result.current.askToggle({ ...row, health: null, ...over }));
    return result.current.pending;
  };

  it.each(['draft', 'paused'] as const)(
    "says a %s one can't go live yet, and why",
    async (status) => {
      content.mockResolvedValueOnce({
        keywords: ['guide'],
        helloOn: true,
        messages: [starter],
      });
      expect(await askToggle({ status })).toMatchObject({
        kind: 'notReady',
        problems: [{ field: 'steps.messages.0', message: 'Add your link to message 1' }],
      });
    },
  );

  it('names the way out where a comment reply can hold no link', async () => {
    content.mockResolvedValueOnce({
      keywords: ['guide'],
      helloOn: false,
      messages: [starter],
    });
    const pending = await askToggle({ status: 'draft' });
    expect(pending).toMatchObject({
      problems: [{ message: expect.stringContaining('Change its words') as string }],
    });
  });

  it('asks as usual with the link', async () => {
    content.mockResolvedValueOnce({
      keywords: ['guide'],
      helloOn: true,
      messages: [{ ...starter, hasLink: true }],
    });
    expect((await askToggle({ status: 'draft' }))?.kind).toBe('goLive');
  });

  describe('the ready-made hello and follow request without a link (#24)', () => {
    const promising = {
      keywords: ['guide'],
      helloOn: true,
      helloText: "Hey there! Tap below and I'll send the link in a sec ✨",
      helloButtons: [{ title: 'Send me the link', action: 'next' }],
      followOn: false,
      followText: 'Follow us first to unlock the link 👀',
      messages: [{ text: 'My own words', hasLink: false }],
    };

    it.each(['draft', 'paused'] as const)('says why a %s one waits', async (status) => {
      content.mockResolvedValueOnce(promising);
      expect(await askToggle({ status })).toMatchObject({
        kind: 'notReady',
        problems: [
          {
            field: 'steps.hello',
            message:
              "Your hello promises a link. Add your link to a message, or change the hello's text and button.",
          },
        ],
      });
      content.mockResolvedValueOnce({ ...promising, helloOn: false, followOn: true });
      expect(await askToggle({ status })).toMatchObject({
        kind: 'notReady',
        problems: [
          {
            field: 'steps.follow',
            message:
              "Your follow request promises a link. Add your link to a message, or change the follow request's words.",
          },
        ],
      });
    });

    it('asks as usual with a typed link, or a start that sends no hello', async () => {
      const messages = [{ text: 'Here: https://a.com', hasLink: false }];
      content.mockResolvedValueOnce({ ...promising, messages });
      expect((await askToggle({ status: 'draft' }))?.kind).toBe('goLive');
      content.mockResolvedValueOnce(promising);
      expect(
        (await askToggle({ status: 'draft', triggerType: 'story_mention' }))?.kind,
      ).toBe('goLive');
    });
  });

  it.each(['draft', 'paused'] as const)(
    'offers nothing for a %s one it could not read, and says so',
    async (status) => {
      toast.error.mockClear();
      content.mockRejectedValueOnce(new Error('offline'));
      expect(await askToggle({ status })).toBeNull();
      expect(toast.error).toHaveBeenCalledTimes(1);
      // Pressing again reads again.
      expect((await askToggle({ status }))?.kind).toBe(
        status === 'draft' ? 'goLive' : 'resume',
      );
    },
  );

  it('opens the row pressed last when another is still being read', async () => {
    const answers: Array<(value: Awaited<ReturnType<typeof content>>) => void> = [];
    const slowly = () =>
      new Promise<Awaited<ReturnType<typeof content>>>((resolve) =>
        answers.push(resolve),
      );
    content.mockImplementationOnce(slowly).mockImplementationOnce(slowly);
    const { result } = renderHook(() => useRowActions(writer), {
      wrapper: createQueryWrapper(),
    });
    const first: AutomationRow = { ...row, status: 'draft' };
    const second: AutomationRow = { ...first, id: 'aut_second' };
    const ready = {
      keywords: ['guide'],
      helloOn: false,
      messages: [{ text: 'Hi', hasLink: false }],
    };
    act(() => {
      void result.current.askToggle(first);
      void result.current.askToggle(second);
    });
    expect(answers).toHaveLength(2);
    await act(async () => answers[0]?.(ready));
    expect(result.current.pending).toBeNull();
    await act(async () => answers[1]?.(ready));
    expect(result.current.pending).toMatchObject({ kind: 'goLive', row: second });
  });

  it.each([
    [
      'a row is opened',
      (hook: ReturnType<typeof useRowActions>) => hook.dropGoLiveRead(),
    ],
    [
      'a delete was asked and closed',
      (hook: ReturnType<typeof useRowActions>) => {
        hook.askDelete({ ...row, id: 'aut_other' });
        hook.close();
      },
    ],
    [
      'a pause was asked and closed',
      (hook: ReturnType<typeof useRowActions>) => {
        void hook.askToggle({ ...row, id: 'aut_other', status: 'live' });
        hook.close();
      },
    ],
  ])('asks nothing late once %s, whether the read answers or fails', async (_, leave) => {
    for (const isFailing of [false, true]) {
      const read = Promise.withResolvers<Awaited<ReturnType<typeof content>>>();
      content.mockReturnValueOnce(read.promise);
      toast.error.mockClear();
      const { result } = renderHook(() => useRowActions(writer), {
        wrapper: createQueryWrapper(),
      });
      act(() => void result.current.askToggle({ ...row, status: 'draft' }));
      act(() => leave(result.current));
      await act(async () => {
        if (isFailing) read.reject(new Error('offline'));
        else read.resolve({ keywords: ['guide'], helloOn: false, messages: [] });
        await read.promise.catch(() => undefined);
      });
      expect(result.current.pending).toBeNull();
      expect(toast.error).not.toHaveBeenCalled();
    }
  });

  it('answers the second press on a row, not the read dropped before it', async () => {
    const dropped = Promise.withResolvers<Awaited<ReturnType<typeof content>>>();
    const wanted = Promise.withResolvers<Awaited<ReturnType<typeof content>>>();
    content.mockReturnValueOnce(dropped.promise).mockReturnValueOnce(wanted.promise);
    toast.error.mockClear();
    const { result } = renderHook(() => useRowActions(writer), {
      wrapper: createQueryWrapper(),
    });
    const draft: AutomationRow = { ...row, status: 'draft' };
    act(() => void result.current.askToggle(draft));
    act(() => result.current.dropGoLiveRead());
    act(() => void result.current.askToggle(draft));
    // The first read still answers with the words missing, as before the edit.
    await act(async () =>
      dropped.resolve({ keywords: [], helloOn: false, messages: [] }),
    );
    expect(result.current.pending).toBeNull();
    await act(async () =>
      wanted.resolve({ keywords: ['guide'], helloOn: false, messages: [] }),
    );
    expect(result.current.pending).toMatchObject({ kind: 'goLive', row: draft });
  });

  it('reads once however often it is pressed, and never replaces an open confirm', async () => {
    content.mockClear();
    const read = Promise.withResolvers<Awaited<ReturnType<typeof content>>>();
    content.mockReturnValueOnce(read.promise);
    const { result } = renderHook(() => useRowActions(writer), {
      wrapper: createQueryWrapper(),
    });
    const draft = { ...row, status: 'draft' as const, health: null };
    await act(async () => {
      void result.current.askToggle(draft);
      void result.current.askToggle(draft);
      await Promise.resolve();
    });
    expect(content).toHaveBeenCalledTimes(1);
    act(() => result.current.askDelete(draft));
    await act(async () => {
      read.resolve({ keywords: ['guide'], helloOn: false, messages: [] });
      await read.promise;
    });
    expect(result.current.pending?.kind).toBe('delete');
  });
});

describe('useRowActions › a step the plan leaves off (AU-L3)', () => {
  const uses = (over: object) => ({
    keywords: ['guide'],
    helloOn: false,
    messages: [{ text: 'Hi', hasLink: false }],
    ...over,
  });
  const hook = () =>
    renderHook(() => useRowActions(writer), { wrapper: createQueryWrapper() });
  const draft: AutomationRow = { ...row, status: 'draft' };

  beforeEach(() => {
    planLocks.mockReset().mockResolvedValue(new Set());
    toast.error.mockClear();
  });

  it.each([
    ['email', { emailOn: true }, 'email_ask', /Ask for their email/],
    ['phone', { phoneOn: true }, 'phone_ask', /Ask for their phone number/],
    [
      'human reply',
      { publicReplyOn: true, humanOn: true },
      'reply_like_person',
      /Reply like a person/,
    ],
  ] as const)('names the locked %s step', async (_case, over, part, words) => {
    content.mockResolvedValueOnce(uses(over));
    planLocks.mockResolvedValue(new Set([part]));
    const { result } = hook();
    await act(() => result.current.askToggle(draft));
    expect(result.current.pending).toMatchObject({
      kind: 'notReady',
      problems: [
        { field: `features.${part}`, message: expect.stringMatching(words) as string },
      ],
    });
  });

  it('asks nothing until the plan has answered', async () => {
    const answers: Array<(locks: ReadonlySet<string>) => void> = [];
    planLocks.mockReturnValue(new Promise((resolve) => answers.push(resolve)));
    content.mockResolvedValueOnce(uses({ emailOn: true }));
    const { result } = hook();
    let asked: Promise<void> | undefined;
    await act(async () => {
      asked = result.current.askToggle(draft);
      await Promise.resolve();
    });
    await waitFor(() => expect(planLocks).toHaveBeenCalledTimes(1));
    expect(result.current.pending).toBeNull();
    await act(async () => {
      answers[0]?.(new Set(['email_ask']));
      await asked;
    });
    expect(result.current.pending?.kind).toBe('notReady');
  });

  it('offers nothing when the plan cannot be read, says so, and reads again', async () => {
    planLocks.mockRejectedValueOnce(new Error('offline'));
    content.mockResolvedValue(uses({ emailOn: true }));
    const { result } = hook();
    await act(() => result.current.askToggle(draft));
    expect(result.current.pending).toBeNull();
    expect(toast.error).toHaveBeenCalledTimes(1);
    await act(() => result.current.askToggle(draft));
    expect(result.current.pending?.kind).toBe('goLive');
  });

  it('reads no plan for an automation without such a step', async () => {
    content.mockResolvedValueOnce(uses({ humanOn: true, publicReplyOn: false }));
    const { result } = hook();
    await act(() => result.current.askToggle(draft));
    expect(result.current.pending?.kind).toBe('goLive');
    expect(planLocks).not.toHaveBeenCalled();
  });
});
