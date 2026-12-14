import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RoleChip } from './RoleChip.tsx';

describe('RoleChip', () => {
  it('renders the label in the role tone', () => {
    render(<RoleChip roleName="Viewer" label="Viewer role" testId="chip" />);
    const chip = screen.getByTestId('chip');
    expect(chip).toHaveTextContent('Viewer role');
    expect(chip.className).toContain('bg-tone-mint');
  });
});
