import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PropertyField } from './PropertyField.tsx';

vi.mock('@/shared/hooks/useViewportTier/index.ts', () => ({
  useViewportTier: () => 'desktop',
}));

const BIRTHDAY = {
  id: 'cprop_1',
  key: 'birthday',
  label: 'Birthday',
  type: 'date' as const,
  options: null,
};

describe('PropertyField', () => {
  it('saves a picked date and clears it back to null', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    renderWithProviders(
      <PropertyField property={BIRTHDAY} value="2026-01-15" canWrite onSave={onSave} />,
    );
    await user.click(await screen.findByTestId('contact-property-birthday-clear'));
    expect(onSave).toHaveBeenLastCalledWith(null);

    await user.click(screen.getByTestId('contact-property-birthday'));
    await user.click(
      await screen.findByTestId('contact-property-birthday-option-2026-01-15'),
    );
    expect(onSave).toHaveBeenLastCalledWith('2026-01-15');
  });

  it('shows a date read-only (disabled) to a viewer', async () => {
    renderWithProviders(
      <PropertyField
        property={BIRTHDAY}
        value={undefined}
        canWrite={false}
        onSave={() => {}}
      />,
    );
    expect(await screen.findByTestId('contact-property-birthday')).toBeDisabled();
  });
});
