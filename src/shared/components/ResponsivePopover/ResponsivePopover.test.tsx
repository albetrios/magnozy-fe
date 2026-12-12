import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ResponsivePopover } from './ResponsivePopover.tsx';

function mockDesktop(matches: boolean) {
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

function renderPanel() {
  render(
    <ResponsivePopover
      open
      onOpenChange={vi.fn()}
      label="You"
      testId="panel"
      trigger={<button type="button">Open</button>}
    >
      <p>Rows</p>
    </ResponsivePopover>,
  );
  return screen.getByTestId('panel');
}

afterEach(() => vi.restoreAllMocks());

describe('ResponsivePopover (launch §3.2, D2/D3)', () => {
  it('is a popover from md that pops in over 160ms', () => {
    mockDesktop(true);
    const panel = renderPanel();
    expect(panel).toHaveAttribute('data-frame', 'popover');
    expect(panel.className).toContain('data-[state=open]:animate-menu-pop');
    expect(panel).toHaveAttribute('aria-label', 'You');
  });

  it('is a titled bottom sheet below md', () => {
    mockDesktop(false);
    const panel = renderPanel();
    expect(panel).toHaveAttribute('data-frame', 'sheet');
    expect(screen.getByRole('dialog', { name: 'You' })).toBeInTheDocument();
    expect(screen.getByText('Rows')).toBeInTheDocument();
  });
});
