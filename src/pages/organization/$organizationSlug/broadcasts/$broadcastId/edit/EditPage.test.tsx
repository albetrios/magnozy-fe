import { QueryClient } from '@tanstack/react-query';
import type * as TanstackRouter from '@tanstack/react-router';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { WHOLE_AUDIENCE } from '../../shared/broadcast-status.ts';
import { broadcastFixture } from '../../shared/broadcasts.fixtures.ts';
import type { Broadcast } from '../../shared/broadcasts-contracts.ts';
import { broadcastsQueryKeys } from '../../shared/broadcasts-query-keys.ts';
import { EditPage } from './EditPage.tsx';

const { getBroadcast, listChannelAccounts } = vi.hoisted(() => ({
  getBroadcast: vi.fn(),
  listChannelAccounts: vi.fn(),
}));

const navigate = vi.hoisted(() => vi.fn());

const sunny = {
  id: 'cha_1',
  handle: 'sunny',
  status: 'connected',
  connectionId: 'chc_1',
  pictureUrl: null,
  isPaused: false,
};

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof TanstackRouter>();
  return {
    ...actual,
    useParams: () => ({ organizationSlug: 'acme', broadcastId: 'bc_1' }),
    useRouter: () => ({ ...actual.useRouter(), navigate }),
  };
});
vi.mock('../../shared/hooks/useEditorAccess/index.ts', () => ({
  useEditorAccess: () => ({
    canWrite: true,
    close: vi.fn(),
    organizationSlug: 'acme',
    searchString: '',
  }),
}));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));
vi.mock('../../shared/broadcasts-api.ts', () => ({
  getBroadcast,
  listSegments: vi.fn(async () => []),
  listContactTags: vi.fn(async () => []),
  countAudience: vi.fn(async () => ({
    matched: 1,
    can_receive_now: 1,
    skipped_in_automation: 0,
    is_counting: false,
  })),
}));

const cancelledRow = broadcastFixture({
  status: 'cancelled',
  conditions: WHOLE_AUDIENCE,
});

describe('EditPage', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    getBroadcast.mockReset();
    navigate.mockReset();
    listChannelAccounts.mockResolvedValue([sunny]);
  });

  it('opens the editor on the draft’s values', async () => {
    getBroadcast.mockResolvedValue(broadcastFixture({ name: 'Spring drop' }));
    renderWithProviders(<EditPage />);
    expect(await screen.findByTestId('broadcast-editor-name')).toHaveValue('Spring drop');
  });

  it("names and checks the broadcast's own account, not the shell's current one", async () => {
    // The shell's pick is @sunny (the first account); the link opens @moon's paused broadcast.
    listChannelAccounts.mockResolvedValue([
      sunny,
      { ...sunny, id: 'cha_2', handle: 'moon', connectionId: 'chc_2', isPaused: true },
    ]);
    getBroadcast.mockResolvedValue(
      broadcastFixture({ channel_account_id: 'cha_2', conditions: WHOLE_AUDIENCE }),
    );
    renderWithProviders(<EditPage />);
    expect(await screen.findByText('Sends from @moon')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('broadcast-editor-submit'));
    expect(await screen.findByTestId('broadcast-editor-send-dialog')).toHaveTextContent(
      '@moon is paused, so nothing goes out',
    );
  });

  it('stays open with the typed words when the broadcast starts, and offers no send (bug 17)', async () => {
    const scheduled = broadcastFixture({
      status: 'scheduled',
      scheduled_at: new Date(Date.now() + 20_000).toISOString(),
      conditions: WHOLE_AUDIENCE,
    });
    getBroadcast.mockResolvedValue(scheduled);
    const { queryClient } = renderWithProviders(<EditPage />);
    const name = await screen.findByTestId('broadcast-editor-name');
    fireEvent.change(name, { target: { value: 'Big sale' } });
    expect(screen.getByTestId('broadcast-editor-hint')).toHaveTextContent('Scheduled.');
    getBroadcast.mockResolvedValue({
      ...scheduled,
      status: 'sending',
      numbers: { ...scheduled.numbers, matched: 6, sent: 1 },
    });
    await queryClient.invalidateQueries();
    await waitFor(() =>
      expect(screen.getByTestId('broadcast-editor-hint')).toHaveTextContent(
        'It already started: 1 of 6 people got it.',
      ),
    );
    expect(screen.getByTestId('broadcast-editor-name')).toHaveValue('Big sale');
    expect(screen.queryByTestId('broadcast-editor-submit')).not.toBeInTheDocument();
    expect(screen.getByTestId('broadcast-editor-save-draft')).toBeEnabled();
  });

  it.each([
    ['cancelled or replaced', () => getBroadcast.mockResolvedValue(cancelledRow)],
    [
      'deleted',
      () =>
        getBroadcast.mockRejectedValue(
          new HttpError('HTTP 404', 404, '/app/broadcasts/bc_1', 'GET', {}),
        ),
    ],
  ])(
    'stays open with the typed words when the broadcast is %s, and offers no send',
    async (_how, answer) => {
      getBroadcast.mockResolvedValue(
        broadcastFixture({ status: 'scheduled', conditions: WHOLE_AUDIENCE }),
      );
      const { queryClient } = renderWithProviders(<EditPage />);
      const name = await screen.findByTestId('broadcast-editor-name');
      fireEvent.change(name, { target: { value: 'Big sale' } });
      answer();
      await queryClient.invalidateQueries();
      await waitFor(() =>
        expect(screen.getByTestId('broadcast-editor-hint')).toHaveTextContent(
          'This broadcast was cancelled or replaced meanwhile. Save your change as a draft.',
        ),
      );
      expect(screen.getByTestId('broadcast-editor-name')).toHaveValue('Big sale');
      expect(screen.queryByTestId('broadcast-editor-submit')).not.toBeInTheDocument();
      expect(screen.getByTestId('broadcast-editor-save-draft')).toBeEnabled();
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['sent', 'sending', 'It already started'],
    ['scheduled', 'scheduled', 'This broadcast was scheduled meanwhile.'],
    ['cancelled', 'cancelled', 'This broadcast was cancelled or replaced meanwhile.'],
  ] as const)(
    'keeps the typed words of a draft someone else %s meanwhile, and offers no send',
    async (_how, status, hint) => {
      getBroadcast.mockResolvedValue(broadcastFixture({ conditions: WHOLE_AUDIENCE }));
      const { queryClient } = renderWithProviders(<EditPage />);
      const name = await screen.findByTestId('broadcast-editor-name');
      fireEvent.change(name, { target: { value: 'Big sale' } });
      getBroadcast.mockResolvedValue(
        broadcastFixture({ status, conditions: WHOLE_AUDIENCE }),
      );
      await queryClient.invalidateQueries();
      await waitFor(() =>
        expect(screen.getByTestId('broadcast-editor-hint')).toHaveTextContent(hint),
      );
      expect(screen.getByTestId('broadcast-editor-name')).toHaveValue('Big sale');
      expect(screen.queryByTestId('broadcast-editor-submit')).not.toBeInTheDocument();
      expect(screen.getByTestId('broadcast-editor-save-draft')).toBeEnabled();
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it('keeps the editor and its words when a later read fails', async () => {
    getBroadcast.mockResolvedValue(broadcastFixture());
    const { queryClient } = renderWithProviders(<EditPage />);
    const name = await screen.findByTestId('broadcast-editor-name');
    fireEvent.change(name, { target: { value: 'Big sale' } });
    getBroadcast.mockRejectedValue(new Error('down'));
    await queryClient.invalidateQueries();
    expect(screen.getByTestId('broadcast-editor-name')).toHaveValue('Big sale');
  });

  describe('with an old copy in the cache', () => {
    /** The next read, held until the returned function answers it. */
    function holdRead() {
      const read = Promise.withResolvers<Broadcast>();
      getBroadcast.mockReturnValue(read.promise);
      return read.resolve;
    }

    /** The page over a cached `bc_1` in `status`, still fresh for the app's default. */
    function renderCached(status: Broadcast['status']) {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: 300_000 } },
      });
      queryClient.setQueryData(
        broadcastsQueryKeys.one('org_1', 'bc_1'),
        broadcastFixture({ status, name: 'Old name' }),
      );
      return renderWithProviders(<EditPage />, { queryClient });
    }

    it('opens the report, never the editor, once it reads that a scheduled one started', async () => {
      const answer = holdRead();
      renderCached('scheduled');
      expect(await screen.findByTestId('broadcast-edit-loading')).toBeInTheDocument();
      expect(screen.queryByTestId('broadcast-editor-name')).not.toBeInTheDocument();
      answer(broadcastFixture({ status: 'sending' }));
      await waitFor(() =>
        expect(navigate).toHaveBeenCalledWith({
          href: expect.stringMatching(/broadcasts\/bc_1$/) as string,
          replace: true,
        }),
      );
      expect(screen.queryByTestId('broadcast-editor-name')).not.toBeInTheDocument();
    });

    it('opens the editor on the values it reads, not the cached ones', async () => {
      getBroadcast.mockResolvedValue(broadcastFixture({ name: 'New name' }));
      renderCached('done');
      expect(await screen.findByTestId('broadcast-editor-name')).toHaveValue('New name');
      expect(navigate).not.toHaveBeenCalled();
    });
  });

  it('does not open a sent broadcast', async () => {
    getBroadcast.mockResolvedValue(broadcastFixture({ status: 'done' }));
    renderWithProviders(<EditPage />);
    await waitFor(() => expect(getBroadcast).toHaveBeenCalled());
    expect(screen.queryByTestId('broadcast-edit')).not.toBeInTheDocument();
  });
});
