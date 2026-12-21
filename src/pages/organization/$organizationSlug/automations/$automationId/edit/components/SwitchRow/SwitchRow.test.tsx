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

  it('keeps its badge out of the name and reads its help as the description', async () => {
    renderWithProviders(
      <SwitchRow
        label="Reply like a person"
        checked={false}
        onCheckedChange={vi.fn()}
        badge={<span>Creator</span>}
        help="On the Creator plan."
        disabled
      />,
    );
    const toggle = await screen.findByRole('switch', { name: 'Reply like a person' });
    expect(screen.getByText('Creator')).toBeInTheDocument();
    expect(toggle).toHaveAccessibleDescription('On the Creator plan.');
    expect(toggle).toBeDisabled();
  });

  it('has no description without help', async () => {
    renderWithProviders(
      <SwitchRow label="Mention them" checked={false} onCheckedChange={vi.fn()} />,
    );
    expect(
      await screen.findByRole('switch', { name: 'Mention them' }),
    ).not.toHaveAttribute('aria-describedby');
  });
});
