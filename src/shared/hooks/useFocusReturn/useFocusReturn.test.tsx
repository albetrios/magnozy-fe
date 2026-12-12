import { fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';

import { useFocusReturn } from './useFocusReturn.ts';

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
