import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { SwitchRow } from './SwitchRow.tsx';

describe('SwitchRow', () => {
  it('toggles by its label', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <SwitchRow label="Ask them to follow" checked={false} onCheckedChange={onChange} />,
    );
    fireEvent.click(await screen.findByRole('switch', { name: 'Ask them to follow' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
