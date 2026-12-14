import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { SharedAccount } from '@/shared/channel-connect/connect-api.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ChooseStage } from './ChooseStage.tsx';

const account = (id: string, state: SharedAccount['state'] = 'free'): SharedAccount => ({
  providerAccountId: id,
  username: `user${id}`,
  pictureUrl: null,
  state,
});

describe('ChooseStage', () => {
  it('ticks the free accounts and adds them', async () => {
    const onAdd = vi.fn();
    renderWithProviders(
      <ChooseStage
        accounts={[account('1'), account('2'), account('3', 'connected_here')]}
        onAdd={onAdd}
        onBack={vi.fn()}
        onShareMore={vi.fn()}
      />,
    );
    // The test id sits on the visible row label; its checkbox holds the state.
    const locked = (await screen.findByTestId('connect-account-3')) as HTMLLabelElement;
    expect(locked.control).toBeDisabled();
    fireEvent.click(screen.getByTestId('connect-account-2'));
    fireEvent.click(screen.getByTestId('connect-add'));
    expect(onAdd).toHaveBeenCalledWith(['1']);
  });
});
