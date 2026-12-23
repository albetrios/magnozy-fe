import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useSyncExternalStore } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as MediaQuery from '@/shared/hooks/useMediaQuery/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { MessageMedia, type MessageMediaShape } from './MessageMedia.tsx';

const screenIs = vi.hoisted(() => ({ wide: false, listeners: new Set<() => void>() }));
vi.mock('@/shared/hooks/useCanHover/index.ts', () => ({ useCanHover: () => false }));
vi.mock('@/shared/hooks/useMediaQuery/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof MediaQuery>()),
  useMediaQuery: () =>
    useSyncExternalStore(
      (listener) => {
        screenIs.listeners.add(listener);
        return () => screenIs.listeners.delete(listener);
      },
      () => screenIs.wide,
    ),
}));

function Chat({ shape }: { shape: MessageMediaShape }) {
  return <MessageMedia type="image" url="https://cdn.example/a.jpg" shape={shape} />;
}

/** The window passes 768px, one way or the other: a phone turned on its side, a tablet split. */
const resizeTo = (width: 'wide' | 'narrow') =>
  act(() => {
    screenIs.wide = width === 'wide';
    for (const listener of screenIs.listeners) listener();
  });

const findTile = () => screen.findByRole('button', { name: 'Photo or video' });

describe('the larger view while the window passes 768px (Round 3 bug 5)', () => {
  beforeEach(() => {
    screenIs.wide = false;
  });

  it('does not open a tablet’s popover again after the window was narrow', async () => {
    screenIs.wide = true;
    renderWithProviders(<Chat shape="tile" />);
    fireEvent.click(await findTile());
    await screen.findByRole('dialog');
    resizeTo('narrow');
    resizeTo('wide');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('hands focus back to the picture on screen when the phone was turned meanwhile', async () => {
    renderWithProviders(<Chat shape="photo" />);
    fireEvent.click(await findTile());
    await screen.findByRole('dialog');
    resizeTo('wide');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(async () => expect(await findTile()).toHaveFocus());
  });
});
