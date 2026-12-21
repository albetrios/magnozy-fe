import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { detailFromWire } from './edit.mapping.ts';

/**
 * The router as the guard meets it: `useBlocker` hands over the guard's `shouldBlockFn`, and a
 * navigation asks it at once — before React renders again — as the router's history does.
 */
const router = vi.hoisted(() => ({
  shouldBlock: (): boolean => false,
  blockedOnNavigate: [] as boolean[],
  navigate: vi.fn(),
}));
router.navigate.mockImplementation(() => {
  router.blockedOnNavigate.push(router.shouldBlock());
});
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

describe('EditPage, the first Save of a fresh draft (#38)', () => {
  it('opens the saved draft without asking "Discard changes?"', async () => {
    createAutomation.mockResolvedValueOnce(saved);
    renderWithProviders(<EditPage />);
    fireEvent.change(await screen.findByTestId('builder-name'), {
      target: { value: 'Price list' },
    });
    expect(router.shouldBlock()).toBe(true);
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
});
