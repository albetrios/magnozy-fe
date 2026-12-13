import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  ResponsiveDrawer,
  ResponsiveDrawerBody,
  ResponsiveDrawerContent,
  ResponsiveDrawerTitle,
} from './ResponsiveDrawer.tsx';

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

function renderDialog() {
  render(
    <ResponsiveDrawer open onOpenChange={vi.fn()}>
      <ResponsiveDrawerContent
        data-testid="frame"
        aria-describedby={undefined}
        closeLabel="Close"
      >
        <ResponsiveDrawerTitle>Record</ResponsiveDrawerTitle>
        <ResponsiveDrawerBody>Body</ResponsiveDrawerBody>
      </ResponsiveDrawerContent>
    </ResponsiveDrawer>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('ResponsiveDrawer (launch §3.5)', () => {
  it('is a side drawer sliding in over 260ms from 768px', () => {
    mockWidth(true);
    renderDialog();
    expect(screen.getByRole('dialog', { name: 'Record' })).toBeInTheDocument();
    expect(screen.getByTestId('frame').className).toContain(
      'data-[state=open]:animate-drawer-slide',
    );
  });

  it('is a phone sheet below 768px, resting at its snap point (vaul moves it)', () => {
    mockWidth(false);
    renderDialog();
    expect(screen.getByRole('dialog', { name: 'Record' })).toBeInTheDocument();
    const frame = screen.getByTestId('frame');
    expect(frame).toHaveAttribute('data-vaul-snap-points', 'true');
    // No slide-in keyframes: their end frame would pin it to the full height.
    expect(frame.className).not.toContain('sheet-slide');
    expect(frame.className).not.toContain('sheet-up');
  });

  it('pads off the strip below the fold at the 76% snap, so the body end stays reachable', () => {
    mockWidth(false);
    renderDialog();
    const frame = screen.getByTestId('frame');
    expect(frame).toHaveAttribute('data-snap', 'partial');
    expect(frame).toHaveClass('pb-[24dvh]');
  });
});
