import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ContactProperties } from './ContactProperties.tsx';

const PROPERTIES = [
  { id: 'cp_1', key: 'plan', label: 'Plan', type: 'text' as const, options: null },
  { id: 'cp_2', key: 'vip', label: 'VIP', type: 'yes_no' as const, options: null },
];

describe('ContactProperties', () => {
  it('saves a text value on blur and a yes / no on pick', async () => {
    const onSave = vi.fn();
    renderWithProviders(
      <ContactProperties properties={PROPERTIES} values={{}} canWrite onSave={onSave} />,
    );
    const field = await screen.findByTestId('contact-property-plan');
    fireEvent.change(field, { target: { value: 'Pro' } });
    fireEvent.blur(field);
    expect(onSave).toHaveBeenCalledWith('plan', 'Pro');
    fireEvent.click(screen.getByTestId('contact-property-vip-yes'));
    expect(onSave).toHaveBeenCalledWith('vip', true);
  });

  it('says when the account has no properties', async () => {
    renderWithProviders(
      <ContactProperties properties={[]} values={{}} canWrite onSave={vi.fn()} />,
    );
    expect(await screen.findByRole('region')).toBeInTheDocument();
  });
});
