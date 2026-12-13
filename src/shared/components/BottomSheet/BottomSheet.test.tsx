import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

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
});
