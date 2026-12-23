import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';

import { COACH_TEST_IDS } from './coach-marks.ts';
import { OnboardingLandingLazy } from './index.ts';

// The confetti canvas is not what these tests watch.
vi.mock('@/shared/components/Confetti/index.ts', () => ({
  Confetti: ({ show }: { show: boolean }) =>
    show ? <div data-testid="confetti" /> : null,
}));

const { setLanding } = useOnboardingStore.getState();
const landingOf = () => useOnboardingStore.getState().landing;
/** What "Show me around" on the Getting started card does. */
const showMeAround = () => act(() => setLanding({ kind: 'welcome' }));
const tip = () => screen.findByTestId(COACH_TEST_IDS.popover, {}, { timeout: 3000 });

describe('OnboardingLandingLazy', () => {
  let target: HTMLElement;

  beforeEach(() => {
    setLanding(null);
    // A shell control for the first tip; jsdom has no layout, so it is given a box.
    target = document.createElement('button');
    target.dataset.testid = 'identity-button';
    target.getClientRects = () => [new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList;
    document.body.append(target);
  });
  afterEach(() => target.remove());

  it('starts the coach marks for a landing already there at mount, once', async () => {
    setLanding({ kind: 'welcome' });
    const view = render(<OnboardingLandingLazy />);
    expect(await tip()).toBeVisible();
    // Spent as soon as it shows: a reload (a new mount) shows nothing again.
    expect(landingOf()).toBeNull();
    view.unmount();
    const { container } = render(<OnboardingLandingLazy />);
    expect(container).toBeEmptyDOMElement();
  });

  it('throws the confetti first on a live landing', async () => {
    setLanding({ kind: 'live' });
    render(<OnboardingLandingLazy />);
    expect(await screen.findByTestId('confetti')).toBeInTheDocument();
    expect(await tip()).toBeVisible();
  });

  it('spends a quiet landing and shows nothing', async () => {
    setLanding({ kind: 'quiet' });
    const { container } = render(<OnboardingLandingLazy />);
    await waitFor(() => expect(landingOf()).toBeNull());
    expect(container).toBeEmptyDOMElement();
  });

  it('starts the tour from "Show me around" without a reload, every time (#31)', async () => {
    render(<OnboardingLandingLazy />);
    expect(screen.queryByTestId(COACH_TEST_IDS.popover)).toBeNull();

    showMeAround();
    expect(await tip()).toBeVisible();
    expect(landingOf()).toBeNull();
    fireEvent.click(screen.getByTestId(COACH_TEST_IDS.skip));
    await waitFor(() => expect(screen.queryByTestId(COACH_TEST_IDS.popover)).toBeNull());

    showMeAround();
    expect(await tip()).toBeVisible();
    expect(landingOf()).toBeNull();
  });
});
