import { act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { OnboardingLanding } from './OnboardingLanding.tsx';

vi.mock('./CoachMarks.tsx', () => ({
  CoachMarks: () => <div data-testid="coach-mark" />,
}));

describe('OnboardingLanding', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('spends the landing and starts the coach marks after 1400ms on a live landing', () => {
    vi.useFakeTimers();
    useOnboardingStore.getState().setLanding({ kind: 'live' });
    const view = renderWithProviders(<OnboardingLanding landing={{ kind: 'live' }} />);
    expect(useOnboardingStore.getState().landing).toBeNull();
    expect(view.queryByTestId('coach-mark')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    expect(view.getByTestId('coach-mark')).toBeInTheDocument();
  });

  it('starts them after 700ms on a welcome landing', () => {
    vi.useFakeTimers();
    const view = renderWithProviders(<OnboardingLanding landing={{ kind: 'welcome' }} />);
    act(() => {
      vi.advanceTimersByTime(699);
    });
    expect(view.queryByTestId('coach-mark')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(view.getByTestId('coach-mark')).toBeInTheDocument();
  });
});
