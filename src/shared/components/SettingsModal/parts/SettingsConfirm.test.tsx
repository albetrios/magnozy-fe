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

  it('keeps a typed-name primary in the primary fill at 45% while off', () => {
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Type the name"
        primaryLabel="Transfer"
        onPrimary={() => {}}
        primaryEnabled={false}
        typedMatch
        testId="typed"
      />,
    );
    const primary = screen.getByTestId('typed-confirm');
    expect(primary).toHaveClass(
      'disabled:not-aria-busy:bg-primary',
      'disabled:not-aria-busy:text-primary-foreground',
      'disabled:not-aria-busy:opacity-45',
    );
    expect(primary).not.toHaveClass('disabled:not-aria-busy:bg-muted-strong');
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

  it('opens any other confirm on its primary, ringed (rotate, H:2928)', async () => {
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Rotate this key?"
        primaryLabel="Rotate key"
        onPrimary={() => {}}
        secondaryLabel="Cancel"
        testId="rotate"
      />,
    );
    await vi.waitFor(() => expect(screen.getByTestId('rotate-confirm')).toHaveFocus());
    expect(screen.getByTestId('rotate-confirm')).toHaveAttribute('data-open-focus');
    expect(screen.getByTestId('rotate-cancel')).not.toHaveAttribute('data-autofocus');
  });

  it('opens a blocked delete on its primary, not on the alternative or Cancel', async () => {
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Transfer or delete your workspace first"
        primaryLabel="Transfer ownership"
        onPrimary={() => {}}
        secondaryLabel="Cancel"
        altLabel="Delete workspace"
        onAlt={() => {}}
        testId="blocked"
      />,
    );
    await vi.waitFor(() => expect(screen.getByTestId('blocked-confirm')).toHaveFocus());
  });

  it('opens a typed-name confirm on its field so the name can be typed at once', async () => {
    // A fine pointer (mouse): a phone keyboard would cover the sheet, so only then the field.
    const matchMedia = window.matchMedia.bind(window);
    const spy = vi
      .spyOn(window, 'matchMedia')
      .mockImplementation((query: string) =>
        query === '(pointer: fine)'
          ? ({ ...matchMedia(query), matches: true } as MediaQueryList)
          : matchMedia(query),
      );
    render(
      <SettingsConfirm
        open
        onOpenChange={() => {}}
        title="Transfer ownership?"
        primaryLabel="Transfer"
        onPrimary={() => {}}
        primaryEnabled={false}
        secondaryLabel="Cancel"
        testId="transfer"
      >
        <input
          aria-label="Type Studio Collective to confirm"
          data-testid="transfer-input"
        />
      </SettingsConfirm>,
    );
    await vi.waitFor(() => expect(screen.getByTestId('transfer-input')).toHaveFocus());
    spy.mockRestore();
  });
});
