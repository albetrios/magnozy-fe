import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { LIVE_STATS_REVEAL_AT, LiveStats } from './LiveStats.tsx';

afterEach(() => {
  document.querySelector('[data-slot="app-main"]')?.remove();
  useThemeStore.setState({ reduceMotion: false });
});

function mountMain(): HTMLElement {
  const main = document.createElement('main');
  main.dataset.slot = 'app-main';
  document.body.append(main);
  return main;
}

describe('LiveStats', () => {
  it('shows the live count and the runs, compact, hidden from screen readers', async () => {
    renderWithProviders(<LiveStats liveCount={3} runsStarted={4900} />);
    const stats = await screen.findByTestId('header-live-stats');
    expect(stats).toHaveAttribute('aria-hidden', 'true');
    expect(stats).toHaveTextContent('3 live');
    expect(stats).toHaveTextContent('4.9K runs');
  });

  it('fades in once the page scrolls past the hero (H:895)', async () => {
    const main = mountMain();
    renderWithProviders(<LiveStats liveCount={3} runsStarted={10} />);
    const stats = await screen.findByTestId('header-live-stats');
    expect(stats).toHaveAttribute('data-shown', 'false');
    act(() => {
      main.scrollTop = LIVE_STATS_REVEAL_AT;
      fireEvent.scroll(main);
    });
    expect(stats).toHaveAttribute('data-shown', 'true');
  });

  it('is simply shown with reduced motion on', async () => {
    mountMain();
    useThemeStore.setState({ reduceMotion: true });
    renderWithProviders(<LiveStats liveCount={1} runsStarted={1} />);
    expect(await screen.findByTestId('header-live-stats')).toHaveAttribute(
      'data-shown',
      'true',
    );
  });
});
