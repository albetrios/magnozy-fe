import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AudienceEmpty } from './AudienceEmpty.tsx';

describe('AudienceEmpty', () => {
  it('offers Clear filters when filtered', () => {
    const onClear = vi.fn();
    render(<AudienceEmpty filtered onClear={onClear} />);
    fireEvent.click(screen.getByTestId('audience-empty-clear'));
    expect(onClear).toHaveBeenCalled();
  });

  it('has no Clear filters with nothing on', () => {
    render(<AudienceEmpty filtered={false} onClear={vi.fn()} />);
    expect(screen.queryByTestId('audience-empty-clear')).not.toBeInTheDocument();
  });
});
