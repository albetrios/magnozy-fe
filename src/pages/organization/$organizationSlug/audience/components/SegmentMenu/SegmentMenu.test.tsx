import { QueryClient } from '@tanstack/react-query';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { type AudienceRule, contactListQuery } from '../../shared/audience-filters.ts';
import { audienceQueryKeys } from '../../shared/audience-query-keys.ts';
import type * as AudienceSegments from '../../shared/audience-segments.ts';
import { SegmentMenu } from './SegmentMenu.tsx';

const { listContacts, listAudienceSegments } = vi.hoisted(() => ({
  listContacts: vi.fn(),
  listAudienceSegments: vi.fn(),
}));
vi.mock('../../shared/audience-api.ts', () => ({ listContacts }));
vi.mock('../../shared/audience-segments.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof AudienceSegments>()),
  listAudienceSegments,
}));

const SEARCH = { q: '', tag: '', sort: 'recent', page: '' } as const;
const GAVE_EMAIL: AudienceRule[] = [{ kind: 'email', value: 'has' }];

/** The list's estimate: 30 people in all, 12 with an email. */
function answerByRules() {
  listContacts.mockImplementation((_account: string, query: Record<string, string>) =>
    Promise.resolve({
      rows: [],
      next: null,
      hasMore: false,
      estimatedTotal: query.has_email === 'true' ? 12 : 30,
    }),
  );
}

function renderMenu(
  rules: readonly AudienceRule[],
  onRulesChange = vi.fn(),
  queryClient?: QueryClient,
) {
  return renderWithProviders(
    <SegmentMenu
      accountId="cha_1"
      search={SEARCH}
      rules={rules}
      onRulesChange={onRulesChange}
      anchor={0}
      canWrite
    />,
    queryClient ? { queryClient } : {},
  );
}

/** Whether the list was asked for the saved segment's count. */
const askedForSegment = () =>
  listContacts.mock.calls.some(
    ([, query]) =>
      JSON.stringify(query) === JSON.stringify(contactListQuery(SEARCH, GAVE_EMAIL, 0)),
  );

describe('SegmentMenu', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listContacts.mockReset();
    listAudienceSegments.mockReset();
    listAudienceSegments.mockResolvedValue([
      { id: 'seg_email', name: 'Gave email', rules: GAVE_EMAIL },
    ]);
    answerByRules();
  });

  it('counts a saved segment with the list it opens (#50)', async () => {
    const onRulesChange = vi.fn();
    renderMenu([], onRulesChange);
    const trigger = await screen.findByTestId('audience-segment');
    await vi.waitFor(() => expect(trigger).toHaveTextContent('30'));
    // A shut menu asks only All (and the current rules, here the same): no segment count.
    expect(askedForSegment()).toBe(false);
    await userEvent.click(trigger);
    const option = await screen.findByRole('menuitemradio', { name: /Gave email/ });
    await vi.waitFor(() => expect(option).toHaveTextContent('12'));
    expect(screen.getByRole('menuitemradio', { name: /All/ })).toHaveTextContent('30');
    // The segment's number is the contacts list's own count for its rules.
    expect(listContacts).toHaveBeenCalledWith(
      'cha_1',
      contactListQuery(SEARCH, GAVE_EMAIL, 0),
      undefined,
    );
    await userEvent.click(option);
    expect(onRulesChange).toHaveBeenCalledWith(GAVE_EMAIL);
  });

  it('shows the same number on the trigger once the segment is picked', async () => {
    renderMenu(GAVE_EMAIL);
    const trigger = await screen.findByTestId('audience-segment');
    await vi.waitFor(() => expect(trigger).toHaveTextContent('Gave email'));
    await vi.waitFor(() => expect(trigger).toHaveTextContent('12'));
    // All, the current rules and the segment: two distinct rule sets, two list counts.
    expect(listContacts).toHaveBeenCalledTimes(2);
  });

  it('asks no segment count while the menu is shut, even after a contact write', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });
    renderMenu([], vi.fn(), queryClient);
    const trigger = await screen.findByTestId('audience-segment');
    await vi.waitFor(() => expect(trigger).toHaveTextContent('30'));
    const before = listContacts.mock.calls.length;
    await queryClient.invalidateQueries({
      queryKey: audienceQueryKeys.lists('org_1', 'cha_1'),
    });
    // The contact write reads All again; the shut menu's segment count only goes stale.
    expect(listContacts.mock.calls).toHaveLength(before + 1);
    expect(askedForSegment()).toBe(false);
    await userEvent.click(trigger);
    const option = await screen.findByRole('menuitemradio', { name: /Gave email/ });
    await vi.waitFor(() => expect(option).toHaveTextContent('12'));
    expect(askedForSegment()).toBe(true);
  });
});
