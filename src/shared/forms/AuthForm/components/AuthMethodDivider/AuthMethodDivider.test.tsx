import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { AuthMethodDivider } from './AuthMethodDivider.tsx';

describe('AuthMethodDivider', () => {
  it('says what comes after the one-click methods', () => {
    render(<AuthMethodDivider />);
    const divider = screen.getByTestId('auth-method-divider');
    expect(divider).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('or with email')).toBeInTheDocument();
    expect(divider.querySelectorAll('[data-slot="separator"]')).toHaveLength(2);
  });

  it('sets the words in the DM Mono caps caption between two hairlines (L13)', () => {
    render(<AuthMethodDivider />);
    const words = screen.getByText('or with email');
    expect(words).toHaveClass(
      'font-mono',
      'uppercase',
      'tracking-[0.08em]',
      'text-[0.65625rem]',
      'text-muted-foreground',
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<AuthMethodDivider />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
