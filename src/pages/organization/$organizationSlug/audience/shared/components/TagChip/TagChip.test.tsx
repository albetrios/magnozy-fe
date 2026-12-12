import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TagChip } from './TagChip.tsx';

describe('TagChip', () => {
  it('shows the tag in its tone', () => {
    render(<TagChip tag="vip" tone="sage" />);
    expect(screen.getByText('vip').parentElement).toHaveAttribute('data-slot', 'pill');
  });
});
