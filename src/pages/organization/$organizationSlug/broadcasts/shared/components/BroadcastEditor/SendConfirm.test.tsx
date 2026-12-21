import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';

import { blankValues, type EditorValues } from '../../broadcast-editor-model.ts';
import type { AudienceCount } from '../../broadcasts-contracts.ts';
import { SendConfirm } from './SendConfirm.tsx';

const current = vi.hoisted(() => ({ value: null as ChannelAccount | null }));

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({
    accounts: current.value ? [current.value] : [],
    current: current.value,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

const account: ChannelAccount = {
  id: 'cha_1',
  handle: 'sunny',
  status: 'connected',
  connectionId: 'chc_1',
  pictureUrl: null,
  isPaused: false,
};

const count: AudienceCount = {
  matched: 4,
  can_receive_now: 1,
  skipped_in_automation: 0,
  is_counting: false,
};

function renderConfirm(audience: AudienceCount, values: Partial<EditorValues> = {}) {
  render(
    <SendConfirm
      open
      onOpenChange={vi.fn()}
      values={{ ...blankValues(), name: 'Spring', ...values }}
      count={audience}
      onConfirm={vi.fn(async () => undefined)}
    />,
  );
  return screen.getByTestId('broadcast-editor-send-dialog');
}

describe('SendConfirm', () => {
  beforeEach(() => {
    current.value = account;
  });

  it('says the people outside the 24-hour window will not get it, and how to reach them', () => {
    const dialog = renderConfirm(count);
    expect(dialog).toHaveTextContent(
      "1 person gets it now. 3 people are outside the 24-hour window and won't get it. To reach them, pick “When their chat opens”.",
    );
  });

  it('names the one person outside the window in the singular', () => {
    const dialog = renderConfirm({ ...count, can_receive_now: 3 });
    expect(dialog).toHaveTextContent(
      "1 person is outside the 24-hour window and won't get it. To reach them, pick “When their chat opens”.",
    );
  });

  it('says nothing goes out while the account is paused', () => {
    current.value = { ...account, isPaused: true };
    const paused =
      '@sunny is paused, so nothing goes out until you resume it in Settings › Connected accounts.';
    expect(renderConfirm(count)).toHaveTextContent(paused);
  });

  it('adds the pause to a scheduled send too', () => {
    current.value = { ...account, isPaused: true };
    expect(renderConfirm(count, { timing: 'open' })).toHaveTextContent(
      '@sunny is paused, so nothing goes out',
    );
  });

  it('leaves the pause out while the account is live', () => {
    expect(renderConfirm(count)).not.toHaveTextContent('is paused');
  });
});
