import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { i18n } from '@/lib/i18n/index.ts';
import { ensureLocale } from '@/lib/i18n/load-namespace.ts';
import { DEFAULT_LOCALE, I18N_LOCALES } from '@/lib/i18n/locales.ts';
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

  describe('nothing shared', () => {
    afterEach(async () => {
      await i18n.changeLanguage(DEFAULT_LOCALE);
    });

    // Round 2 #4: only English held the `[bold part, rest]` pairs, so the other
    // ten languages showed the box with no reasons at all.
    it.each(I18N_LOCALES)('lists the three reasons in %s', async (locale) => {
      await ensureLocale(locale);
      await i18n.changeLanguage(locale);
      renderWithProviders(
        <ChooseStage
          accounts={[]}
          onAdd={vi.fn()}
          onBack={vi.fn()}
          onShareMore={vi.fn()}
        />,
      );
      const reasons = within(
        await screen.findByTestId('connect-choose-empty'),
      ).getAllByRole('listitem');
      expect(reasons).toHaveLength(3);
      for (const reason of reasons) {
        expect(reason.querySelector('strong')?.textContent).toBeTruthy();
      }
    });
  });
});
