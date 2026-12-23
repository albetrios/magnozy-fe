import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { detailFromWire } from './edit.mapping.ts';

/**
 * The router as the guard meets it: `useBlocker` hands over the guard's `shouldBlockFn`, and a
 * navigation asks it at once — before React renders again — unless it skips the blockers, as
 * the router's history does.
 */
const router = vi.hoisted(() => ({
  shouldBlock: (): boolean => false,
  blockedOnNavigate: [] as boolean[],
  navigate: vi.fn(),
}));
const navigateAsTheRouterDoes = (options: { ignoreBlocker?: boolean }) => {
  router.blockedOnNavigate.push(options.ignoreBlocker ? false : router.shouldBlock());
};
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => router.navigate,
  useParams: () => ({ automationId: 'new' }),
  useSearch: () => ({ start: 'dm_keyword' }),
  useBlocker: ({ shouldBlockFn }: { shouldBlockFn: () => boolean }) => {
    router.shouldBlock = shouldBlockFn;
    return { status: 'idle', proceed: undefined, reset: undefined };
  },
}));
vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'nora.studio' } }),
  useChannelAccount: () => null,
}));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));

const saved = detailFromWire({
  id: 'aut_new',
  name: 'Price list',
  status: 'draft',
  trigger_type: 'dm_keyword',
  channel_account_id: 'cha_1',
  keyword_match: 'similar',
  keywords: [],
  target_scope: 'any',
  target_instagram_media_id: null,
  target_instagram_story_id: null,
  target_starts_at: null,
  target_ends_at: null,
  active_starts_at: null,
  active_ends_at: null,
  starter_questions: [],
  ref_code: null,
  is_public_reply_enabled: false,
  public_reply_texts: [],
  is_public_reply_mention_enabled: false,
  is_reply_like_person_enabled: false,
  is_hide_comment_after_direct_message_enabled: false,
  updated_at: '2026-12-21T00:00:00Z',
  updated_by_user_id: 'usr_nora',
  steps: {},
});
const createAutomation = vi.hoisted(() => vi.fn());
vi.mock('./edit.api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createAutomation,
}));

const { EditPage } = await import('./EditPage.tsx');

/** The last place the page navigated to. */
const lastHref = () =>
  (router.navigate.mock.calls.at(-1)?.[0] as { href?: string } | undefined)?.href;

/** Opens the fresh draft and names it, so it has unsaved changes. */
async function openNamedDraft() {
  renderWithProviders(<EditPage />);
  fireEvent.change(await screen.findByTestId('builder-name'), {
    target: { value: 'Price list' },
  });
  expect(router.shouldBlock()).toBe(true);
}

describe('EditPage, the first Save of a fresh draft (#38)', () => {
  beforeEach(() => {
    router.navigate.mockReset();
    router.navigate.mockImplementation(navigateAsTheRouterDoes);
    router.blockedOnNavigate = [];
    createAutomation.mockReset();
  });

  it('opens the saved draft without asking "Discard changes?"', async () => {
    createAutomation.mockResolvedValueOnce(saved);
    await openNamedDraft();
    fireEvent.click(screen.getByTestId('builder-save'));

    await waitFor(() =>
      expect(router.navigate).toHaveBeenCalledWith(
        expect.objectContaining({ href: expect.stringMatching(/\/aut_new\/edit$/) }),
      ),
    );
    expect(createAutomation).toHaveBeenCalledTimes(1);
    expect(router.blockedOnNavigate).toEqual([false]);
    expect(screen.queryByText('Discard changes?')).not.toBeInTheDocument();
  });

  it('lets a close asked while "Saving…" go ahead once the create lands', async () => {
    let land: (detail: typeof saved) => void = () => {};
    createAutomation.mockReturnValueOnce(
      new Promise((resolve) => {
        land = resolve;
      }),
    );
    await openNamedDraft();
    fireEvent.click(screen.getByTestId('builder-save'));
    fireEvent.click(screen.getByTestId('builder-close'));
    expect(await screen.findByText('Discard changes?')).toBeInTheDocument();

    await act(async () => {
      land(saved);
      await Promise.resolve();
    });

    await waitFor(() => expect(lastHref()).toMatch(/\/automations$/));
    expect(router.navigate).not.toHaveBeenCalledWith(
      expect.objectContaining({ href: expect.stringMatching(/\/aut_new\/edit$/) }),
    );
  });
});
