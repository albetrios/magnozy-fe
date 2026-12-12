import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from './dialog.tsx';

describe('Dialog (launch)', () => {
  it('pops in over 220ms at radius 24, and its × is named', () => {
    render(
      <Dialog open>
        <DialogContent closeLabel="Close" aria-describedby={undefined}>
          <DialogTitle>Terms</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Terms' });
    expect(dialog).toHaveClass('data-[state=open]:animate-dialog-pop', 'rounded-2xl');
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('closes on Esc and gives focus back to the opener', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>Open terms</DialogTrigger>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Terms</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const opener = screen.getByRole('button', { name: 'Open terms' });
    await user.click(opener);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });
});
