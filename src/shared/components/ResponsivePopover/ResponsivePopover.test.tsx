import { fireEvent, render, screen } from '@testing-library/react';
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

  it('drops the phone sheet’s visible title and × when bare, keeping its name', () => {
    mockDesktop(false);
    render(
      <ResponsivePopover
        open
        onOpenChange={vi.fn()}
        label="Filter"
        bareSheet
        trigger={<button type="button">Open</button>}
      >
        <p>Rows</p>
      </ResponsivePopover>,
    );
    expect(screen.getByRole('dialog', { name: 'Filter' })).toBeInTheDocument();
    expect(screen.queryByTestId('bottom-sheet-close')).not.toBeInTheDocument();
    expect(
      screen.getByText('Filter').closest('[data-slot="bottom-sheet-header"]'),
    ).toHaveClass('sr-only');
  });
});

describe('ResponsivePopover menu (D78)', () => {
  function renderMenu(onOpenChange = vi.fn()) {
    render(
      <ResponsivePopover
        open
        onOpenChange={onOpenChange}
        label="You"
        testId="panel"
        menu
        trigger={<button type="button">Open</button>}
      >
        <button type="button" role="menuitem" tabIndex={-1}>
          Profile
        </button>
        <button type="button" role="menuitem" tabIndex={-1}>
          Sign out
        </button>
      </ResponsivePopover>,
    );
    return onOpenChange;
  }

  it('is a role="menu" from md, opened from a menu button, on its first item', () => {
    mockDesktop(true);
    renderMenu();
    const menu = screen.getByRole('menu', { name: 'You' });
    expect(menu).toHaveAttribute('data-testid', 'panel');
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
    expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveFocus();
  });

  it('wraps the phone sheet’s rows in a role="menu" named like the sheet', () => {
    mockDesktop(false);
    renderMenu();
    expect(screen.getByRole('menu', { name: 'You' })).toContainElement(
      screen.getByRole('menuitem', { name: 'Sign out' }),
    );
  });

  it('opens from the button with ↓', () => {
    mockDesktop(true);
    const onOpenChange = vi.fn();
    render(
      <ResponsivePopover
        open={false}
        onOpenChange={onOpenChange}
        label="You"
        menu
        trigger={<button type="button">Open</button>}
      >
        <span />
      </ResponsivePopover>,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'Open' }), { key: 'ArrowDown' });
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
