import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { LogOut, Settings } from '@/shared/icons/index.ts';

import { ShellMenuItem } from './ShellMenuItem.tsx';

describe('ShellMenuItem', () => {
  it('renders the label and note and calls onSelect on click', async () => {
    const onSelect = vi.fn();
    render(
      <ShellMenuItem
        icon={Settings}
        label="Settings"
        note="Owners only"
        onSelect={onSelect}
        testId="shell-menu-settings"
      />,
    );
    const row = screen.getByTestId('shell-menu-settings');
    expect(row).toHaveTextContent('Settings');
    expect(row).toHaveTextContent('Owners only');
    await userEvent.click(row);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('does not call onSelect when disabled', async () => {
    const onSelect = vi.fn();
    render(<ShellMenuItem icon={LogOut} label="Sign out" onSelect={onSelect} disabled />);
    const row = screen.getByRole('menuitem', { name: 'Sign out' });
    expect(row).toBeDisabled();
    await userEvent.click(row);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('uses the danger tone class for destructive rows', () => {
    render(<ShellMenuItem icon={LogOut} label="Sign out" tone="danger" />);
    expect(screen.getByRole('menuitem', { name: 'Sign out' })).toHaveClass(
      'text-destructive',
    );
  });
});
