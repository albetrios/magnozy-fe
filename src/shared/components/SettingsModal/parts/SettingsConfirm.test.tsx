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

  it('wears the danger sticker on a danger card, and the green primary on a plan move', () => {
    const { unmount } = render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Remove card?"
        primaryLabel="Remove card"
        onPrimary={() => {}}
        danger
        testId="danger"
      />,
    );
    expect(screen.getByTestId('danger').querySelector('svg')).not.toBeNull();
    unmount();
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Upgrade to Creator?"
        primaryLabel="Upgrade"
        onPrimary={() => {}}
        success
        testId="plan"
      />,
    );
    expect(screen.getByTestId('plan-confirm')).toHaveClass('bg-success-strong');
  });

  it('opens a removal on Cancel so Enter never runs it', async () => {
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Remove this member?"
        primaryLabel="Remove"
        onPrimary={() => {}}
        danger
        secondaryLabel="Cancel"
        testId="remove"
      />,
    );
    await vi.waitFor(() => expect(screen.getByTestId('remove-cancel')).toHaveFocus());
  });
});
