import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { RecipientFilter } from './RecipientFilter.tsx';

const counts = { all: 3, sent: 2, replied: 1, tapped: 0, skipped: 1, failed: 0 };

describe('RecipientFilter', () => {
  it('clears back to all', () => {
    const onChange = vi.fn();
    render(<RecipientFilter value="failed" counts={counts} onChange={onChange} />);
    fireEvent.click(screen.getByTestId('broadcast-report-filter-clear'));
    expect(onChange).toHaveBeenCalledWith('all');
  });

  it('picks a chip on phones', () => {
    const onChange = vi.fn();
    render(<RecipientFilter value="all" counts={counts} onChange={onChange} />);
    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[2] as HTMLElement);
    expect(onChange).toHaveBeenCalledWith('replied');
  });
});
