import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { ChoiceChips } from './ChoiceChips.tsx';

const CHOICES = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
] as const;

describe('ChoiceChips', () => {
  it('marks the chosen chip and reports a new pick', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ChoiceChips
        label="Follows you"
        value="yes"
        choices={CHOICES}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Yes' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    fireEvent.click(screen.getByRole('radio', { name: 'No' }));
    expect(onChange).toHaveBeenCalledWith('no');
    expect(await axe(container)).toHaveNoViolations();
  });
});
