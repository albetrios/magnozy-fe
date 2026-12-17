import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BROADCASTS_TEST_IDS } from '../../../broadcasts.constants.ts';
import { TimingStep, type TimingValues } from './TimingStep.tsx';

vi.mock('@/shared/hooks/useViewportTier/index.ts', () => ({
  useViewportTier: () => 'desktop',
}));

const TODAY = '2026-10-03';

function renderStep(values: Partial<TimingValues>) {
  const onChange = vi.fn();
  renderWithProviders(
    <TimingStep
      values={{ timing: 'scheduled', date: '', time: '', days: 3, ...values }}
      onChange={onChange}
      today={TODAY}
      error={null}
    />,
  );
  return { onChange, user: userEvent.setup() };
}

describe('TimingStep', () => {
  it('picks a scheduled date and time with the themed pickers', async () => {
    const { onChange, user } = renderStep({ timing: 'scheduled' });
    await user.click(await screen.findByTestId(BROADCASTS_TEST_IDS.date));
    await user.click(
      await screen.findByTestId(`${BROADCASTS_TEST_IDS.date}-option-2026-10-04`),
    );
    expect(onChange).toHaveBeenLastCalledWith({ date: '2026-10-04' });

    await user.click(screen.getByTestId(BROADCASTS_TEST_IDS.time));
    await user.click(
      await screen.findByTestId(`${BROADCASTS_TEST_IDS.time}-option-10:00`),
    );
    expect(onChange).toHaveBeenLastCalledWith({ time: '10:00' });
  });

  it('picks how many days to wait for a chat to open', async () => {
    const { onChange, user } = renderStep({ timing: 'open' });
    const days = await screen.findByTestId(BROADCASTS_TEST_IDS.days);
    await user.click(days);
    const listbox = await screen.findByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options).toHaveLength(7);
    const last = options.at(-1);
    if (!last) throw new Error('no day options');
    await user.click(last);
    expect(onChange).toHaveBeenLastCalledWith({ days: 7 });
  });
});
