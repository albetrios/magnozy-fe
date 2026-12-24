import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import automationsEnglish from '@/locales/en/automations.json';
import { HttpError } from '@/shared/errors/HttpError.ts';

import {
  lockSecondsLeft,
  useAutomationStatusActions,
} from './useAutomationStatusActions.ts';

const api = vi.hoisted(() => ({
  deleteAutomation: vi.fn(),
  restoreAutomation: vi.fn(),
  goLiveAutomation: vi.fn(),
}));
vi.mock('../../automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...api,
}));

const toast = vi.hoisted(() => ({
  info: vi.fn(),
  success: vi.fn(),
  warning: vi.fn(),
  error: vi.fn(),
  undo: vi.fn(),
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: toast }));

function queryWrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: new QueryClient() }, children);
}

describe('lockSecondsLeft', () => {
  it('is 0 with no lock', () => {
    expect(lockSecondsLeft(undefined, 5_000)).toBe(0);
  });

  it('rounds the remaining time up to whole seconds', () => {
    expect(lockSecondsLeft(1_000, 1_500)).toBe(10);
    expect(lockSecondsLeft(1_000, 10_100)).toBe(1);
  });

  it('frees the automation after 10 seconds', () => {
    expect(lockSecondsLeft(1_000, 11_000)).toBe(0);
  });
});

describe('pause "keep" copy (#48)', () => {
  // The server holds a paused automation's waiting messages until it is live again
  // (magnozy-be fix-lane-three-and-five-edge-cases R7): the copy must not promise they still go out.
  it('says follow-ups on the way wait and go out once the automation is on again', () => {
    expect(automationsEnglish.toast.pausedKeep).toMatch(
      /wait and go out when it’s on again/,
    );
    expect(automationsEnglish.toast.pausedKeep).not.toMatch(/still go out/);
    expect(automationsEnglish.confirm.pause.keep).toMatch(
      /wait and go out when it’s on again/,
    );
  });
});

describe('Undo after a delete (Round 2 #18)', () => {
  beforeEach(() => {
    for (const call of [...Object.values(api), ...Object.values(toast)]) call.mockReset();
    api.deleteAutomation.mockResolvedValue(undefined);
    api.restoreAutomation.mockResolvedValue([]);
  });

  /** Delete, then press the toast's Undo and let the restore settle. */
  async function deleteThenUndo(status: string) {
    const { result } = renderHook(() => useAutomationStatusActions(), {
      wrapper: queryWrapper,
    });
    await act(() =>
      result.current.remove({ id: 'aut_1', name: 'Send the guide', status }),
    );
    expect(toast.undo).toHaveBeenCalledWith('Automation deleted', expect.anything());
    const [, { onUndo }] = toast.undo.mock.calls[0] as [string, { onUndo: () => void }];
    await act(async () => {
      onUndo();
      await Promise.resolve();
    });
  }

  it('puts a live automation back live — magnozy-be restores it paused', async () => {
    api.goLiveAutomation.mockResolvedValue([]);
    await deleteThenUndo('live');
    expect(api.restoreAutomation).toHaveBeenCalledWith('aut_1', expect.any(String));
    expect(api.goLiveAutomation).toHaveBeenCalledWith('aut_1');
    expect(api.restoreAutomation.mock.invocationCallOrder[0]).toBeLessThan(
      api.goLiveAutomation.mock.invocationCallOrder[0] ?? 0,
    );
    expect(toast.success).toHaveBeenCalledWith('Automation restored and live again');
  });

  it('says it is paused when going live again is refused', async () => {
    api.goLiveAutomation.mockRejectedValue(new Error('not ready'));
    await deleteThenUndo('live');
    expect(toast.warning).toHaveBeenCalledExactlyOnceWith(
      'Automation restored — it’s paused. Turn it on when you’re ready.',
      expect.anything(),
    );
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('keeps what the restore warned about when going live again is refused', async () => {
    api.restoreAutomation.mockResolvedValue(['The link name is taken.']);
    api.goLiveAutomation.mockRejectedValue(new Error('not ready'));
    await deleteThenUndo('live');
    expect(toast.warning).toHaveBeenCalledExactlyOnceWith(
      'Automation restored — it’s paused. Turn it on when you’re ready.\nThe link name is taken.',
      expect.anything(),
    );
  });

  it('says what the restore and the go-live warn about (AU-T1)', async () => {
    api.restoreAutomation.mockResolvedValue(['The link name is taken.']);
    api.goLiveAutomation.mockResolvedValue(['"offer" is also used by "Sale C".']);
    await deleteThenUndo('live');
    expect(toast.success).toHaveBeenCalledWith('Automation restored and live again');
    expect(toast.warning).toHaveBeenCalledExactlyOnceWith(
      'The link name is taken.\n"offer" is also used by "Sale C".',
      expect.anything(),
    );
  });

  it('only restores a paused or draft automation', async () => {
    await deleteThenUndo('paused');
    expect(api.goLiveAutomation).not.toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith('Automation restored');
  });

  it('does not go live when the restore fails', async () => {
    api.restoreAutomation.mockRejectedValue(new Error('gone'));
    await deleteThenUndo('live');
    expect(api.goLiveAutomation).not.toHaveBeenCalled();
  });
});

describe('a way to start waiting on Meta (bug 49)', () => {
  const refusal = () =>
    new HttpError('refused', 409, '/x', 'POST', {
      error: {
        reason: 'automation_not_ready',
        errors: [
          {
            field: 'trigger_type',
            reason: 'feature_not_offered',
            message: '"mention" is waiting on Meta and cannot go live yet.',
          },
        ],
      },
    });

  beforeEach(() => {
    for (const call of [...Object.values(api), ...Object.values(toast)]) call.mockReset();
    api.goLiveAutomation.mockRejectedValue(refusal());
  });

  it.each([
    [
      'names the start in words',
      'mention',
      "@mention is waiting on Meta's approval and can't go live yet.",
    ],
    [
      'says it plainly when the start is not known',
      undefined,
      "This way to start is waiting on Meta's approval and can't go live yet.",
    ],
  ] as const)('%s', async (_label, triggerType, message) => {
    const { result } = renderHook(() => useAutomationStatusActions(), {
      wrapper: queryWrapper,
    });
    const outcome = await act(() =>
      result.current.goLive(
        { id: 'aut_1', name: 'Tags', ...(triggerType ? { triggerType } : {}) },
        { resume: false, first: false },
      ),
    );
    expect(outcome).toEqual({
      kind: 'notReady',
      problems: [{ field: 'trigger_type', code: 'feature_not_offered', message }],
    });
  });
});

describe('a step the plan lacks (AU-L3)', () => {
  beforeEach(() => {
    for (const call of [...Object.values(api), ...Object.values(toast)]) call.mockReset();
  });

  it.each([
    [
      'features.email_ask',
      '“Ask for their email” is on the Creator plan. Turn it off, or upgrade in Billing.',
    ],
    [
      'features.follow_check',
      "One of this automation's steps needs a higher plan. Upgrade in Billing, or turn that step off.",
    ],
  ])('names %s in the screen’s words when it knows it', async (field, message) => {
    api.goLiveAutomation.mockRejectedValue(
      new HttpError('refused', 409, '/x', 'POST', {
        error: {
          reason: 'automation_not_ready',
          errors: [{ field, reason: 'plan_lacks_feature', message: 'x' }],
        },
      }),
    );
    const { result } = renderHook(() => useAutomationStatusActions(), {
      wrapper: queryWrapper,
    });
    const outcome = await act(() =>
      result.current.goLive(
        { id: 'aut_1', name: 'Emails' },
        { resume: false, first: false },
      ),
    );
    expect(outcome).toEqual({
      kind: 'notReady',
      problems: [{ field, code: 'plan_lacks_feature', message }],
    });
  });
});

describe('the warnings of a go-live (AU-T1)', () => {
  beforeEach(() => {
    for (const call of [...Object.values(api), ...Object.values(toast)]) call.mockReset();
  });

  const goLive = async () => {
    const { result } = renderHook(() => useAutomationStatusActions(), {
      wrapper: queryWrapper,
    });
    return act(() =>
      result.current.goLive(
        { id: 'aut_1', name: 'Sale D' },
        { resume: false, first: false },
      ),
    );
  };

  it('names the automation that shares the word, after the success message', async () => {
    const detail = '"offer" is also used by "Sale C". "Sale D" answers it.';
    api.goLiveAutomation.mockResolvedValue([detail]);
    await expect(goLive()).resolves.toEqual({ kind: 'done' });
    expect(toast.success).toHaveBeenCalledWith('Automation is live');
    expect(toast.warning).toHaveBeenCalledExactlyOnceWith(detail, expect.anything());
    expect(toast.success.mock.invocationCallOrder[0]).toBeLessThan(
      toast.warning.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it('shows only the success message for a word nobody shares', async () => {
    api.goLiveAutomation.mockResolvedValue([]);
    await goLive();
    expect(toast.success).toHaveBeenCalledWith('Automation is live');
    expect(toast.warning).not.toHaveBeenCalled();
  });
});

describe('while the account is paused nothing is called live (AU-S1)', () => {
  beforeEach(() => {
    for (const call of [...Object.values(api), ...Object.values(toast)]) call.mockReset();
    api.goLiveAutomation.mockResolvedValue([]);
    api.restoreAutomation.mockResolvedValue([]);
    api.deleteAutomation.mockResolvedValue(undefined);
  });
  const target = { id: 'aut_1', name: 'Guide', status: 'live' };
  const ON =
    "It's on, but the account is paused. Nobody is answered until the account is resumed.";

  it.each([
    [
      'the first go-live',
      { resume: false, first: true },
      'Your first automation is live 🎉',
    ],
    ['a go-live', { resume: false, first: false }, 'Automation is live'],
    ['a resume', { resume: true, first: false }, 'Automation resumed'],
  ])(
    '%s says it is on and answers nobody, and is live once resumed',
    async (_case, how, live) => {
      const { result, rerender } = renderHook(
        (accountPaused: boolean) => useAutomationStatusActions({ accountPaused }),
        { wrapper: queryWrapper, initialProps: true },
      );
      await act(() => result.current.goLive(target, how));
      expect(toast.info).toHaveBeenCalledExactlyOnceWith(ON);
      expect(toast.success).not.toHaveBeenCalled();
      rerender(false);
      await act(() => result.current.goLive({ ...target, id: 'aut_2' }, how));
      expect(toast.success).toHaveBeenCalledExactlyOnceWith(live);
    },
  );

  it('Undo of a delete says it is back and answers nobody', async () => {
    const { result } = renderHook(
      () => useAutomationStatusActions({ accountPaused: true }),
      { wrapper: queryWrapper },
    );
    await act(() => result.current.remove(target));
    const [, { onUndo }] = toast.undo.mock.calls[0] as [string, { onUndo: () => void }];
    await act(async () => {
      onUndo();
      await Promise.resolve();
    });
    expect(toast.info).toHaveBeenCalledExactlyOnceWith(
      'Automation restored and on, but the account is paused. Nobody is answered until the account is resumed.',
    );
    expect(toast.success).not.toHaveBeenCalled();
  });
});
