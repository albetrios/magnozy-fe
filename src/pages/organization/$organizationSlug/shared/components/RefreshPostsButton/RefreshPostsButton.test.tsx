import { useQuery } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { RefreshPostsButton } from './RefreshPostsButton.tsx';

const { post, notify, notifyError, readList } = vi.hoisted(() => ({
  post: vi.fn(),
  notify: { success: vi.fn(), error: vi.fn() },
  notifyError: vi.fn(),
  readList: vi.fn(),
}));
vi.mock('@/core/http/api.ts', () => ({ api: { post } }));
vi.mock('@/shared/notify/index.ts', () => ({ notify }));
vi.mock('@/shared/errors/errorHandler.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notifyError,
}));

const REFRESH = 'Refresh posts from Instagram';

function Screen({ accountId = 'cha_1' }: { accountId?: string | null }) {
  const list = useQuery<string[]>({ queryKey: ['posts'], queryFn: () => readList() });
  return (
    <>
      <RefreshPostsButton accountId={accountId} queryKeys={[['posts']]} />
      <p data-testid="list">{list.data?.join(',')}</p>
    </>
  );
}

/** magnozy-be's error answer. */
const refusal = (status: number, reason: string) =>
  new HttpError('refused', status, '/refresh', 'POST', {
    error: { reason, detail: 'The server’s words' },
  });

describe('RefreshPostsButton', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    readList.mockResolvedValue(['old']);
  });

  it('is busy until the new posts are on screen, then says how many there are', async () => {
    const user = userEvent.setup();
    let answer: (value: unknown) => void = () => {};
    post.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    renderWithProviders(<Screen />);
    const button = await screen.findByRole('button', { name: REFRESH });
    expect(button).toHaveAccessibleDescription(/Just posted\?/);
    await waitFor(() => expect(screen.getByTestId('list')).toHaveTextContent('old'));

    await user.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    readList.mockResolvedValue(['new', 'old']);
    answer({ data: { added_count: 1 } });

    await waitFor(() => expect(notify.success).toHaveBeenCalled());
    expect(screen.getByTestId('list')).toHaveTextContent('new,old');
    expect(notify.success.mock.calls[0]?.[0]).toBe('1 new post added.');
    await waitFor(() => expect(button).toBeEnabled());
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith(
      '/app/social/instagram/accounts/{channel_account_id}/media/refresh',
      { params: { channel_account_id: 'cha_1' }, body: {} },
    );
  });

  it('sends one request for a double click, and says when nothing is new', async () => {
    const user = userEvent.setup();
    let answer: (value: unknown) => void = () => {};
    post.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    renderWithProviders(<Screen />);
    await user.dblClick(await screen.findByRole('button', { name: REFRESH }));
    answer({ data: { added_count: 0 } });
    await waitFor(() => expect(notify.success).toHaveBeenCalled());
    expect(notify.success.mock.calls[0]?.[0]).toBe('Your posts are up to date.');
    expect(post).toHaveBeenCalledTimes(1);
  });

  it.each([
    [503, 'instagram_unavailable', /isn't answering right now/, 1],
    [409, 'instagram_not_connected', /Reconnect Instagram/, 2],
  ])(
    'says a %i %s in its own words and can be pressed again',
    async (status, reason, copy, reads) => {
      const user = userEvent.setup();
      post.mockRejectedValue(refusal(status, reason));
      renderWithProviders(<Screen />);
      const button = await screen.findByRole('button', { name: REFRESH });
      await user.click(button);
      await waitFor(() => expect(notify.error).toHaveBeenCalled());
      expect(notify.error.mock.calls[0]?.[0]).toMatch(copy);
      expect(notifyError).not.toHaveBeenCalled();
      expect(screen.getByTestId('list')).toHaveTextContent('old');
      await waitFor(() => expect(readList).toHaveBeenCalledTimes(reads));
      expect(button).toBeEnabled();
    },
  );

  it('leaves any other failure to the app’s usual message', async () => {
    const user = userEvent.setup();
    post.mockRejectedValue(refusal(429, 'rate_limited'));
    renderWithProviders(<Screen />);
    await user.click(await screen.findByRole('button', { name: REFRESH }));
    await waitFor(() => expect(notifyError).toHaveBeenCalledTimes(1));
    expect(notify.error).not.toHaveBeenCalled();
  });

  it('never calls the posts up to date when the answer does not say how many are new', async () => {
    const user = userEvent.setup();
    post.mockResolvedValue({ data: {} });
    renderWithProviders(<Screen />);
    await user.click(await screen.findByRole('button', { name: REFRESH }));
    await waitFor(() => expect(notifyError).toHaveBeenCalledTimes(1));
    expect(notify.success).not.toHaveBeenCalled();
  });

  it('waits for an account', async () => {
    renderWithProviders(<Screen accountId={null} />);
    expect(await screen.findByRole('button', { name: REFRESH })).toBeDisabled();
  });
});
