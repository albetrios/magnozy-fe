import { fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';

import {
  rememberMenuOpener,
  useFocusReturn,
  useOverlayOpenerReturn,
} from './useFocusReturn.ts';

function Layer({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useFocusReturn(true, ref);
  useEffect(() => close.current?.focus(), []);
  return (
    <div ref={ref}>
      <button ref={close} type="button" onClick={onClose}>
        Close layer
      </button>
    </div>
  );
}

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open layer
      </button>
      <button type="button">Elsewhere</button>
      {open ? <Layer onClose={() => setOpen(false)} /> : null}
    </>
  );
}

describe('useFocusReturn', () => {
  it('puts focus back on the opener when the layer closes', () => {
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Open layer' });
    opener.focus();
    // fireEvent, not .click(): it runs inside act, so the layer mounts and unmounts.
    fireEvent.click(opener);
    const close = screen.getByRole('button', { name: 'Close layer' });
    expect(close).toHaveFocus();
    fireEvent.click(close);
    expect(screen.queryByRole('button', { name: 'Close layer' })).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('leaves focus alone when the user already moved it elsewhere', () => {
    function Controlled({ open }: { open: boolean }) {
      useFocusReturn(open);
      return null;
    }
    const { rerender } = render(
      <>
        <button type="button">Opener</button>
        <button type="button">Other</button>
        <Controlled open={false} />
      </>,
    );
    screen.getByRole('button', { name: 'Opener' }).focus();
    rerender(
      <>
        <button type="button">Opener</button>
        <button type="button">Other</button>
        <Controlled open />
      </>,
    );
    screen.getByRole('button', { name: 'Other' }).focus();
    rerender(
      <>
        <button type="button">Opener</button>
        <button type="button">Other</button>
        <Controlled open={false} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Other' })).toHaveFocus();
  });
});

describe('useOverlayOpenerReturn', () => {
  function Probe({
    handlers,
  }: {
    handlers: (h: ReturnType<typeof useOverlayOpenerReturn>) => void;
  }) {
    handlers(useOverlayOpenerReturn({}));
    return null;
  }
  function setup() {
    let h: ReturnType<typeof useOverlayOpenerReturn> | undefined;
    render(
      <>
        <button type="button">Row</button>
        <div role="menu" data-return-focus-to="menu-button">
          <button type="button" id="menu-button-item" role="menuitem">
            Item
          </button>
        </div>
        <button type="button" id="menu-button">
          You
        </button>
        <Probe handlers={(next) => (h = next)} />
      </>,
    );
    if (!h) throw new Error('no handlers');
    return h;
  }

  it('hands focus back to what had it when the overlay opened', () => {
    const h = setup();
    const row = screen.getByRole('button', { name: 'Row' });
    row.focus();
    h.onOpenAutoFocus(new Event('open'));
    screen.getByRole('button', { name: 'You' }).focus();
    const close = new Event('close', { cancelable: true });
    h.onCloseAutoFocus(close);
    expect(row).toHaveFocus();
    expect(close.defaultPrevented).toBe(true);
  });

  it('opened from a menu item, hands focus to the menu’s button', () => {
    const h = setup();
    screen.getByRole('menuitem', { name: 'Item' }).focus();
    h.onOpenAutoFocus(new Event('open'));
    h.onCloseAutoFocus(new Event('close', { cancelable: true }));
    expect(screen.getByRole('button', { name: 'You' })).toHaveFocus();
  });

  it('falls back to a menu just picked when focus was already on the page body', () => {
    const h = setup();
    const you = screen.getByRole('button', { name: 'You' });
    rememberMenuOpener(you);
    (document.activeElement as HTMLElement | null)?.blur();
    h.onOpenAutoFocus(new Event('open'));
    h.onCloseAutoFocus(new Event('close', { cancelable: true }));
    expect(you).toHaveFocus();
    rememberMenuOpener(null);
  });

  it('leaves focus to a caller that already placed it', () => {
    const h = setup();
    const row = screen.getByRole('button', { name: 'Row' });
    row.focus();
    h.onOpenAutoFocus(new Event('open'));
    const you = screen.getByRole('button', { name: 'You' });
    you.focus();
    const close = new Event('close', { cancelable: true });
    close.preventDefault();
    h.onCloseAutoFocus(close);
    expect(you).toHaveFocus();
  });
});
