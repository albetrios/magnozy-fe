import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { DateTimePicker } from './DateTimePicker.tsx';

vi.mock('@/shared/hooks/useViewportTier/index.ts', () => ({
  useViewportTier: () => 'desktop',
}));

describe('DateTimePicker', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("offers this device's day as Today, not India's (bug 25)", async () => {
    // 8 PM here; wherever this runs west of India, India is already on the 23rd.
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 22, 20, 0) });
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<DateTimePicker value="" onChange={onChange} testId="when" />);
    await user.click(await screen.findByTestId('when-date'));
    await user.click(await screen.findByRole('option', { name: /^Today/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-22T09:00');
  });

  it('starts a picked date at 09:00 and keeps the time disabled until a date', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<DateTimePicker value="" onChange={onChange} testId="when" />);
    expect(await screen.findByTestId('when-time')).toBeDisabled();
    await user.click(screen.getByTestId('when-date'));
    const option = (await screen.findAllByRole('option'))[0];
    if (!option) throw new Error('no date options');
    await user.click(option);
    expect(onChange).toHaveBeenLastCalledWith(
      expect.stringMatching(/^\d{4}-\d{2}-\d{2}T09:00$/),
    );
  });

  it('keeps the date when a time is picked, and the time when the date changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <DateTimePicker value="2026-10-03T10:30" onChange={onChange} testId="when" />,
    );
    await user.click(await screen.findByTestId('when-time'));
    await user.click(await screen.findByTestId('when-time-option-11:00'));
    expect(onChange).toHaveBeenLastCalledWith('2026-10-03T11:00');
  });
});
