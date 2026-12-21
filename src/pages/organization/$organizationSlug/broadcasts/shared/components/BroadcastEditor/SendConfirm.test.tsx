import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { blankValues, type EditorValues } from '../../broadcast-editor-model.ts';
import type { AudienceCount } from '../../broadcasts-contracts.ts';
import { SendConfirm } from './SendConfirm.tsx';

// `value` is the broadcast's account; `other`, listed first, the shell's current pick.
const current = vi.hoisted(() => ({
  value: null as ChannelAccount | null,
  other: null as ChannelAccount | null,
}));
const { listChannelAccounts } = vi.hoisted(() => ({ listChannelAccounts: vi.fn() }));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));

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
  // The shell's account list, already read (as the organization shell prefetches it).
  const accounts = [current.other, current.value].filter((row) => row !== null);
  listChannelAccounts.mockResolvedValue(accounts);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(channelAccountQueryKeys.list('org_1'), accounts);
  render(
    <QueryClientProvider client={client}>
      <SendConfirm
        open
        onOpenChange={vi.fn()}
        values={{ ...blankValues(), name: 'Spring', ...values }}
        count={audience}
        accountId="cha_1"
        onConfirm={vi.fn(async () => undefined)}
      />
    </QueryClientProvider>,
  );
  return screen.getByTestId('broadcast-editor-send-dialog');
}

describe('SendConfirm', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    current.value = account;
    current.other = null;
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

  it("says who outside the window won't get a send at a set time either", () => {
    const dialog = renderConfirm(count, {
      timing: 'scheduled',
      date: '2026-12-24',
      time: '10:00',
    });
    expect(dialog).toHaveTextContent(
      /Spring goes to 4 people on .+\. You can cancel it until then\. 3 people are outside the 24-hour window and won't get it\. To reach them, pick “When their chat opens”\./,
    );
  });

  it('says nothing about the window when it waits for chats to open', () => {
    expect(renderConfirm(count, { timing: 'open' })).not.toHaveTextContent(
      'outside the 24-hour window',
    );
  });

  it('says first that nothing goes out while the account is paused, and drops "gets it now"', () => {
    current.value = { ...account, isPaused: true };
    const dialog = renderConfirm(count);
    expect(dialog).toHaveTextContent(
      "@sunny is paused, so nothing goes out until you resume it in Settings › Connected accounts. 3 people are outside the 24-hour window and won't get it.",
    );
    expect(dialog).not.toHaveTextContent('gets it now');
  });

  it('puts the pause before a scheduled body too', () => {
    current.value = { ...account, isPaused: true };
    expect(renderConfirm(count, { timing: 'open' })).toHaveTextContent(
      /@sunny is paused, so nothing goes out until you resume it in Settings › Connected accounts\. Spring goes out whenever a chat opens/,
    );
  });

  it("reads the broadcast's own account, not the shell's current one", () => {
    current.value = { ...account, isPaused: true };
    current.other = { ...account, id: 'cha_2', handle: 'moon' };
    expect(renderConfirm(count)).toHaveTextContent('@sunny is paused');
  });

  it('leaves the pause out while the account is live', () => {
    expect(renderConfirm(count)).not.toHaveTextContent('is paused');
  });
});
