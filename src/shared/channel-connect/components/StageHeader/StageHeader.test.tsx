import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StageHeader } from './StageHeader.tsx';

describe('StageHeader', () => {
  it('renders the heading', () => {
    render(<StageHeader kicker="Connect" title="Add an account" icon={null} tint="" />);
    expect(screen.getByRole('heading', { name: 'Add an account' })).toBeInTheDocument();
  });
});
