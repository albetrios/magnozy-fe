import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { SendingStopNote } from './SendingStopNote.tsx';

const access = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({
  useCan: ({ permission }: { permission: string }) =>
    access.permissions.includes(permission),
}));

const RETURN_HREF = '/organization/acme/broadcasts?status=sending';

function renderNote(reason: string, stopUntil: string | null = null) {
  return renderWithProviders(
    <SendingStopNote
      stop={{ reason, stop_until: stopUntil }}
      handle="@sunny"
      organizationSlug="acme"
      returnHref={RETURN_HREF}
    />,
  );
}

describe('SendingStopNote', () => {
  beforeEach(() => {
    access.permissions = ['automation:update', 'channel-account:manage'];
  });

  it('says when a slowed account goes on, with nothing to press', async () => {
    renderNote('too_fast', new Date(Date.now() + 60_000).toISOString());
    const note = await screen.findByRole('status');
    expect(note).toHaveTextContent(
      /Instagram asked us to slow down\. Broadcasts from @sunny go on at .*\d/,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('opens the connect sheet as a reconnect that comes back here', async () => {
    const { router } = renderNote('login_expired');
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue();
    fireEvent.click(await screen.findByTestId('broadcasts-hold-reconnect'));
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    const href = vi.mocked(navigate).mock.lastCall?.[0].href ?? '';
    const url = new URL(href, 'https://app.test');
    expect(url.pathname).toBe('/organization/acme/connect');
    expect(url.searchParams.get('from')).toBe(RETURN_HREF);
    expect(url.searchParams.get('reconnect')).toBe('true');
    expect(screen.getByRole('status')).not.toHaveTextContent('Ask an Admin');
  });

  it('tells a writer who cannot manage accounts to ask an Admin', async () => {
    access.permissions = ['automation:update'];
    renderNote('login_expired');
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Reconnect it to send the rest. Ask an Admin to reconnect.',
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('gives a viewer the reason alone', async () => {
    access.permissions = [];
    renderNote('login_expired');
    const note = await screen.findByRole('status');
    expect(note).toHaveTextContent('Instagram stopped sending for @sunny.');
    expect(note).not.toHaveTextContent('Ask an Admin');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
