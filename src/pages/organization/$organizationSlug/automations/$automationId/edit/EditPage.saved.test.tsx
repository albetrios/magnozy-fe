import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { getAutomation } from './edit.api.ts';
import { detailFromWire } from './edit.mapping.ts';

const navigate = vi.fn();
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNavigate: () => navigate,
  useParams: () => ({ automationId: 'aut_1' }),
  useSearch: () => ({}),
  useBlocker: () => ({ status: 'idle', proceed: undefined, reset: undefined }),
}));
const account = vi.hoisted(() => ({
  isPaused: false,
  asked: [] as (string | null)[],
}));
vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'nora.studio' } }),
  useChannelAccount: (id: string | null) => {
    account.asked.push(id);
    return { id, handle: 'nora.studio', connectionId: null, isPaused: account.isPaused };
  },
}));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));
// The Problems card reads its account's problems: none here.
vi.mock('../../shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listHealthProblems: vi.fn(async () => []),
}));

const wire = {
  id: 'aut_1',
  name: 'Price list on the spring reel',
  status: 'live' as const,
  trigger_type: 'comment' as const,
  channel_account_id: 'cha_1',
  keyword_match: 'similar' as const,
  keywords: ['price', 'cost', 'link'],
  target_scope: 'any' as const,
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
  health: { status: 'healthy' as const },
  updated_at: '2026-12-01T00:00:00Z',
  updated_by_user_id: 'usr_nora',
  steps: {
    hello: {
      on: true,
      versions: [{ text: 'Hey!', buttons: [{ title: 'Send it', action: 'next' }] }],
    },
    messages: [{ kind: 'text', text: 'Here it is in the shop.', wait_minutes: 0 }],
    tags: { on: true, list: ['price-request'] },
  },
};
const updateAutomation = vi.hoisted(() => vi.fn());
vi.mock('./edit.api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  updateAutomation,
  getAutomation: vi.fn(async () => detailFromWire(wire)),
}));

const { EditPage } = await import('./EditPage.tsx');

describe('EditPage on a saved automation', () => {
  afterEach(() => {
    account.isPaused = false;
  });

  it('opens clean: closing asks nothing, even after the record is read again', async () => {
    const { queryClient } = renderWithProviders(<EditPage />);
    expect(await screen.findByTestId('builder-section-messages')).toBeInTheDocument();
    await act(async () => {
      await queryClient.invalidateQueries();
    });
    fireEvent.click(screen.getByTestId('builder-footer-close'));
    expect(screen.queryByText('Discard changes?')).not.toBeInTheDocument();
    expect(navigate).toHaveBeenCalled();
  });

  it('says in its pill, as the list does, why a live one does not answer (AU-L2, AU-S1)', async () => {
    vi.mocked(getAutomation).mockResolvedValueOnce(
      detailFromWire({ ...wire, active_ends_at: '2020-01-01T00:00:00Z' }),
    );
    const { unmount } = renderWithProviders(<EditPage />);
    expect(await screen.findByText('Dates ended')).toBeInTheDocument();
    unmount();
    account.isPaused = true;
    renderWithProviders(<EditPage />);
    expect(await screen.findByText('Account paused')).toBeInTheDocument();
    const hint = screen.getByTestId('builder-hint');
    expect(hint).toHaveTextContent(
      'Not answering right now. Save to apply your changes.',
    );
    expect(hint).not.toHaveClass('text-success');
  });

  it('reads the automation’s own account, not the one the page works on', async () => {
    account.asked = [];
    vi.mocked(getAutomation).mockResolvedValueOnce(
      detailFromWire({ ...wire, channel_account_id: 'cha_other' }),
    );
    renderWithProviders(<EditPage />);
    await screen.findByTestId('builder-hint');
    expect(account.asked).toContain('cha_other');
    expect(account.asked).not.toContain('cha_1');
  });

  it('is Stopped when magnozy-be stopped it for its texts, with no green "Live" hint', async () => {
    vi.mocked(getAutomation).mockResolvedValueOnce(
      detailFromWire({ ...wire, stopped_reason: 'bad_text' }),
    );
    renderWithProviders(<EditPage />);
    expect(await screen.findByText('Stopped')).toBeInTheDocument();
    const hint = screen.getByTestId('builder-hint');
    expect(hint).toHaveTextContent('Stopped. Save to apply your changes.');
    expect(hint).not.toHaveClass('text-success');
  });

  const fillLink = async () => {
    fireEvent.click(await screen.findByTestId('builder-message-add-link-0'));
    fireEvent.change(await screen.findByTestId('builder-link-title'), {
      target: { value: 'Try link' },
    });
    fireEvent.change(screen.getByTestId('builder-link-url'), {
      target: { value: 'https://example.com/not-sure' },
    });
  };

  it.each([
    ['the button', () => fireEvent.click(screen.getByTestId('builder-link-save'))],
    [
      'Enter in a field',
      () => fireEvent.submit(screen.getByTestId('builder-link-url').closest('form')!),
    ],
  ])(
    '"Save link" by %s changes the editor only; Close asks (bug 5)',
    async (_by, save) => {
      navigate.mockClear();
      updateAutomation.mockClear();
      renderWithProviders(<EditPage />);
      await fillLink();
      save();
      expect(await screen.findByText('https://example.com/not-sure')).toBeInTheDocument();
      // The form's submit is async: give a wrong save time to start.
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      expect(updateAutomation).not.toHaveBeenCalled();
      fireEvent.click(screen.getByTestId('builder-footer-close'));
      expect(await screen.findByText('Discard changes?')).toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it('"Save changes" then saves the link with every other change (bugs 1 and 5)', async () => {
    updateAutomation.mockReset().mockResolvedValue(detailFromWire(wire));
    renderWithProviders(<EditPage />);
    fireEvent.change(await screen.findByTestId('builder-message-text-0'), {
      target: { value: 'NEW message' },
    });
    await fillLink();
    fireEvent.click(screen.getByTestId('builder-link-save'));
    fireEvent.click(await screen.findByTestId('builder-message-wait-0'));
    fireEvent.click(screen.getByTestId('builder-save'));
    await vi.waitFor(() => expect(updateAutomation).toHaveBeenCalledTimes(1));
    expect(JSON.stringify(updateAutomation.mock.calls[0])).toContain('NEW message');
    expect(JSON.stringify(updateAutomation.mock.calls[0])).toContain('"wait_minutes":1');
    expect(JSON.stringify(updateAutomation.mock.calls[0])).toContain(
      'https://example.com/not-sure',
    );
  });
});
