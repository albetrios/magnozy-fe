import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SettingsConfirm } from './SettingsConfirm.tsx';

describe('SettingsConfirm', () => {
  it('runs the primary and offers the alternative', async () => {
    const onPrimary = vi.fn();
    const onAlt = vi.fn();
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Transfer or delete your workspace first"
        primaryLabel="Transfer ownership"
        onPrimary={onPrimary}
        secondaryLabel="Cancel"
        altLabel="Delete workspace"
        onAlt={onAlt}
        testId="block"
      />,
    );
    await userEvent.click(screen.getByTestId('block-confirm'));
    await userEvent.click(screen.getByTestId('block-alt'));
    expect(onPrimary).toHaveBeenCalledOnce();
    expect(onAlt).toHaveBeenCalledOnce();
  });

  it('keeps the primary off until enabled', () => {
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Type the name"
        primaryLabel="Transfer"
        onPrimary={() => {}}
        primaryEnabled={false}
        testId="typed"
      />,
    );
    expect(screen.getByTestId('typed-confirm')).toBeDisabled();
  });
});
