import { QueryClient } from '@tanstack/react-query';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { ContactPage } from '../../shared/audience-api.ts';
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
  anchor = 0,
) {
  return renderWithProviders(
    <SegmentMenu
      accountId="cha_1"
      search={SEARCH}
      rules={rules}
      onRulesChange={onRulesChange}
      anchor={anchor}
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
    expect(onRulesChange).toHaveBeenCalledWith(GAVE_EMAIL, expect.any(Number));
  });

  describe('a page left open for hours', () => {
    const NEW_THIS_WEEK: AudienceRule[] = [{ kind: 'firstSeen', days: 7 }];
    /** Now, 10:00:42; the page's rules last changed at 04:00. */
    const NOW = Date.parse('2026-12-21T10:00:42.000Z');
    const PAGE_ANCHOR = Date.parse('2026-12-21T04:00:00.000Z');
    const OPENED_AT = Date.parse('2026-12-21T10:00:00.000Z');

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(NOW);
      listAudienceSegments.mockResolvedValue([
        { id: 'seg_new', name: 'New this week', rules: NEW_THIS_WEEK },
      ]);
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it('counts a segment from the menu’s opening, and the pick applies that time (#50)', async () => {
      const onRulesChange = vi.fn();
      renderMenu([], onRulesChange, undefined, PAGE_ANCHOR);
      await userEvent.click(await screen.findByTestId('audience-segment'));
      const option = await screen.findByRole('menuitemradio', { name: /New this week/ });
      await vi.waitFor(() =>
        expect(listContacts).toHaveBeenCalledWith(
          'cha_1',
          contactListQuery(SEARCH, NEW_THIS_WEEK, OPENED_AT),
          undefined,
        ),
      );
      // Not from the page's last rule change, six hours back.
      expect(listContacts).not.toHaveBeenCalledWith(
        'cha_1',
        contactListQuery(SEARCH, NEW_THIS_WEEK, PAGE_ANCHOR),
        undefined,
      );
      await userEvent.click(option);
      // The list the pick opens counts back from the same time as its number.
      expect(onRulesChange).toHaveBeenCalledWith(NEW_THIS_WEEK, OPENED_AT);
    });

    it('keeps a segment’s number on a reopen in a new minute until the new count answers', async () => {
      const reopenedQuery = contactListQuery(
        SEARCH,
        NEW_THIS_WEEK,
        Date.parse('2026-12-21T10:01:00.000Z'),
      );
      // The count from the new minute answers only when the test says so.
      const reopenedCount = Promise.withResolvers<ContactPage>();
      listContacts.mockImplementation(
        (_account: string, query: Record<string, string>) =>
          JSON.stringify(query) === JSON.stringify(reopenedQuery)
            ? reopenedCount.promise
            : Promise.resolve({
                rows: [],
                next: null,
                hasMore: false,
                estimatedTotal: 7,
              }),
      );
      renderMenu([], vi.fn(), undefined, PAGE_ANCHOR);
      const trigger = await screen.findByTestId('audience-segment');
      await userEvent.click(trigger);
      const option = await screen.findByRole('menuitemradio', { name: /New this week/ });
      await vi.waitFor(() => expect(option).toHaveTextContent('7'));
      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() =>
        expect(screen.queryByRole('menuitemradio', { name: /New this week/ })).toBeNull(),
      );

      vi.setSystemTime(Date.parse('2026-12-21T10:01:30.000Z'));
      await userEvent.click(trigger);
      await vi.waitFor(() =>
        expect(listContacts).toHaveBeenCalledWith('cha_1', reopenedQuery, undefined),
      );
      const reopened = await screen.findByRole('menuitemradio', {
        name: /New this week/,
      });
      expect(reopened).toHaveTextContent('7');

      reopenedCount.resolve({ rows: [], next: null, hasMore: false, estimatedTotal: 9 });
      await vi.waitFor(() => expect(reopened).toHaveTextContent('9'));
    });
  });

  it('explains to a Viewer why a filter cannot be saved, in one toast however often asked', async () => {
    const info = vi.spyOn(notify, 'info');
    renderWithProviders(
      <SegmentMenu
        accountId="cha_1"
        search={SEARCH}
        rules={[{ kind: 'phone', value: 'has' }]}
        onRulesChange={vi.fn()}
        anchor={0}
        canWrite={false}
      />,
    );
    await userEvent.click(await screen.findByTestId('audience-segment'));
    await userEvent.click(await screen.findByTestId('audience-segment-save'));
    expect(info).toHaveBeenCalledWith('Viewers can use segments but not create them', {
      id: 'audience-segment-viewer-save',
    });
    info.mockRestore();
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
