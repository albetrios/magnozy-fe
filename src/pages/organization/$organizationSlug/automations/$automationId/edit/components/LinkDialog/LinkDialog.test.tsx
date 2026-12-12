import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { LinkDialog } from './LinkDialog.tsx';

describe('LinkDialog (D36)', () => {
  it('refuses an address that is not https', async () => {
    const onSave = vi.fn();
    renderWithProviders(
      <LinkDialog initial={null} open onOpenChange={vi.fn()} onSave={onSave} />,
    );
    fireEvent.change(await screen.findByTestId('builder-link-title'), {
      target: { value: 'Shop' },
    });
    fireEvent.change(screen.getByTestId('builder-link-url'), {
      target: { value: 'www.shop.com' },
    });
    fireEvent.click(screen.getByTestId('builder-link-save'));
    expect(onSave).not.toHaveBeenCalled();
    // The app's D36 message, not the browser's own url-field bubble.
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Links must start with https://',
    );
  });

  it('saves a full https address', async () => {
    const onSave = vi.fn();
    renderWithProviders(
      <LinkDialog initial={null} open onOpenChange={vi.fn()} onSave={onSave} />,
    );
    fireEvent.change(await screen.findByTestId('builder-link-title'), {
      target: { value: 'Shop' },
    });
    fireEvent.change(screen.getByTestId('builder-link-url'), {
      target: { value: 'https://shop.com' },
    });
    fireEvent.click(screen.getByTestId('builder-link-save'));
    expect(onSave).toHaveBeenCalledWith({ title: 'Shop', url: 'https://shop.com' });
  });
});
