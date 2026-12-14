import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { PRODUCT_NAME } from '@/lib/product-identity.ts';
import { useThemeStore } from '@/shared/store/useThemeStore/index.ts';

import { PublicLogo } from './PublicLogo.tsx';
import { PublicThemeToggle } from './PublicThemeToggle.tsx';

describe('PublicThemeToggle', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
  });

  it('draws Light and Dark as a pressed pair and switches the mode', async () => {
    const { container } = render(<PublicThemeToggle />);
    const group = screen.getByTestId('theme-toggle');
    // A native <fieldset>: the group role is implicit.
    expect(screen.getByRole('group', { name: 'Theme' })).toBe(group);
    expect(screen.getByTestId('theme-light')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('theme-dark')).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(screen.getByTestId('theme-dark'));
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(screen.getByTestId('theme-dark')).toHaveAttribute('aria-pressed', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('presses neither while the stored mode is System', () => {
    useThemeStore.getState().setTheme('system');
    render(<PublicThemeToggle />);
    expect(screen.getByTestId('theme-light')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('theme-dark')).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('PublicLogo', () => {
  it('names the logo once and draws the lowercase wordmark', () => {
    render(<PublicLogo testId="logo" />);
    const logo = screen.getByRole('img', { name: PRODUCT_NAME });
    expect(logo).toHaveAttribute('data-testid', 'logo');
    expect(screen.getByTestId('public-logo-wordmark')).toHaveTextContent(
      PRODUCT_NAME.toLowerCase(),
    );
    for (const part of logo.children) expect(part).toHaveAttribute('aria-hidden', 'true');
  });
});
