import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogTitle,
} from './ResponsiveDialog.tsx';

function mockWidth(matches: boolean) {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches,
    media: '',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList);
}

function renderDialog({ layerClassName }: { layerClassName?: string } = {}) {
  render(
    <ResponsiveDialog open onOpenChange={vi.fn()}>
      <ResponsiveDialogContent
        data-testid="frame"
        aria-describedby={undefined}
        closeLabel="Close"
        layerClassName={layerClassName}
      >
        <ResponsiveDialogTitle>Terms</ResponsiveDialogTitle>
        <ResponsiveDialogBody>Body</ResponsiveDialogBody>
      </ResponsiveDialogContent>
    </ResponsiveDialog>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('ResponsiveDialog (launch §3.5)', () => {
  it('is a centred dialog that pops in over 220ms from 640px', () => {
    mockWidth(true);
    renderDialog();
    expect(screen.getByRole('dialog', { name: 'Terms' })).toBeInTheDocument();
    expect(screen.getByTestId('frame').className).toContain(
      'data-[state=open]:animate-dialog-pop',
    );
  });

  it('is a bottom sheet below 640px', () => {
    mockWidth(false);
    renderDialog();
    expect(screen.getByRole('dialog', { name: 'Terms' })).toBeInTheDocument();
    expect(screen.getByTestId('frame').className).toContain('animate-sheet-slide-vaul');
  });

  it.each([
    { frame: 'dialog', wide: true, scrim: 'dialog-overlay' },
    { frame: 'sheet', wide: false, scrim: 'drawer-overlay' },
  ])('raises the $frame and its scrim over a layer', ({ wide, scrim }) => {
    mockWidth(wide);
    renderDialog({ layerClassName: 'z-[60]' });
    expect(screen.getByTestId('frame')).toHaveClass('z-[60]');
    expect(document.querySelector(`[data-slot="${scrim}"]`)).toHaveClass('z-[60]');
  });
});
