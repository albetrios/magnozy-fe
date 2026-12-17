import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PlaceholderPrecededContext } from '@/shared/components/LazyOverlay/lazy-surface-context.ts';
import { Button } from '@/shared/components/ui/button.tsx';

import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
} from './BottomSheet.tsx';

function renderSheet(
  props: Partial<React.ComponentProps<typeof BottomSheetContent>> = {},
) {
  const onOpenChange = vi.fn();
  render(
    <BottomSheet open onOpenChange={onOpenChange}>
      <BottomSheetContent data-testid="sheet" aria-describedby={undefined} {...props}>
        <BottomSheetHeader>
          <BottomSheetTitle>New automation</BottomSheetTitle>
        </BottomSheetHeader>
        <BottomSheetBody>Body</BottomSheetBody>
        <BottomSheetFooter>
          <button type="button">Continue</button>
        </BottomSheetFooter>
      </BottomSheetContent>
    </BottomSheet>,
  );
  return { onOpenChange, sheet: screen.getByTestId('sheet') };
}

describe('BottomSheet (launch §3.5)', () => {
  it('draws the design’s 40px bordered × when given a close label, and it closes', async () => {
    const user = userEvent.setup();
    const { onOpenChange, sheet } = renderSheet({ closeLabel: 'Close' });
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveClass('size-10', 'border', 'absolute', 'end-4', 'top-4');
    expect(sheet).toHaveAttribute('data-has-close');
    await user.click(close);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('draws no × without a close label', () => {
    renderSheet();
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('opens on its primary action, not the ×', async () => {
    const onOpenChange = vi.fn();
    render(
      <BottomSheet open onOpenChange={onOpenChange}>
        <BottomSheetContent closeLabel="Close" aria-describedby={undefined}>
          <BottomSheetTitle>Connect</BottomSheetTitle>
          <Button>Continue to Meta</Button>
        </BottomSheetContent>
      </BottomSheet>,
    );
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Continue to Meta' })).toHaveFocus(),
    );
  });

  it('slides up over 340ms (280ms on phones), radius 28, at most 88dvh', () => {
    const { sheet } = renderSheet();
    expect(sheet.className).toContain('data-[state=open]:animate-sheet-slide-vaul!');
    expect(sheet.className).toContain(
      'max-md:data-[state=open]:animate-phone-sheet-slide-vaul!',
    );
    expect(sheet.className).not.toContain('animate-sheet-up');
    expect(sheet.className).toContain(
      'data-[vaul-drawer-direction=bottom]:rounded-t-3xl',
    );
    expect(sheet.className).toContain(
      'data-[vaul-drawer-direction=bottom]:max-h-[88dvh]',
    );
  });

  it.each([
    ['wide', 'max-w-[65rem]'],
    ['picker', 'max-w-[56.25rem]'],
    ['menu', 'max-w-[35rem]'],
  ] as const)('the %s size is %s wide', (size, width) => {
    const { sheet } = renderSheet({ size });
    expect(sheet).toHaveClass(width);
    expect(sheet).toHaveAttribute('data-size', size);
  });

  it('draws one grab bar, a pill the Sharp shape can square', () => {
    const { sheet } = renderSheet();
    expect(sheet.querySelectorAll('[data-slot="pill"]')).toHaveLength(1);
  });

  it('can take the whole phone screen (connect, D7)', () => {
    const { sheet } = renderSheet({ fullScreenOnPhone: true });
    expect(sheet.className).toContain('max-sm:data-[vaul-drawer-direction=bottom]:h-dvh');
  });

  it('is a named dialog that Esc closes', async () => {
    const { onOpenChange } = renderSheet();
    expect(screen.getByRole('dialog', { name: 'New automation' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('does not slide in again when a loading placeholder already showed it', () => {
    render(
      <PlaceholderPrecededContext value>
        <BottomSheet open>
          <BottomSheetContent aria-describedby={undefined} data-testid="replayed-sheet">
            <BottomSheetTitle>Builder</BottomSheetTitle>
          </BottomSheetContent>
        </BottomSheet>
      </PlaceholderPrecededContext>,
    );
    expect(screen.getByTestId('replayed-sheet').className).not.toContain(
      'animate-sheet-slide',
    );
  });
});
