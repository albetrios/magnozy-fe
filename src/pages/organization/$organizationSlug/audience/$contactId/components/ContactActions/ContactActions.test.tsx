import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ContactActions } from './ContactActions.tsx';

describe('ContactActions', () => {
  it('opens the chat', async () => {
    const onOpenChat = vi.fn();
    renderWithProviders(
      <ContactActions
        handle="@sunny"
        hasChat
        canDelete
        onOpenChat={onOpenChat}
        onDelete={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('contact-open-chat'));
    expect(onOpenChat).toHaveBeenCalled();
  });

  it('deletes only after the confirm', async () => {
    const onDelete = vi.fn();
    renderWithProviders(
      <ContactActions
        handle="@sunny"
        hasChat={false}
        canDelete
        onOpenChat={vi.fn()}
        onDelete={onDelete}
      />,
    );
    fireEvent.click(await screen.findByTestId('contact-delete'));
    expect(onDelete).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByTestId('confirm-dialog-accept'));
    expect(onDelete).toHaveBeenCalled();
  });

  it('hides Delete without the permission', async () => {
    renderWithProviders(
      <ContactActions
        handle="@sunny"
        hasChat
        canDelete={false}
        onOpenChat={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    await screen.findByTestId('contact-open-chat');
    expect(screen.queryByTestId('contact-delete')).not.toBeInTheDocument();
  });
});
