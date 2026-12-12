import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { TagMenu } from './TagMenu.tsx';

describe('TagMenu', () => {
  it('shows the chosen tag and clears it', async () => {
    const onChange = vi.fn();
    renderWithProviders(<TagMenu tag="vip" tags={[]} onChange={onChange} />);
    expect(await screen.findByTestId('audience-tag-filter')).toHaveTextContent('vip');
    fireEvent.click(screen.getByTestId('audience-tag-clear'));
    expect(onChange).toHaveBeenCalledWith('');
  });
});
