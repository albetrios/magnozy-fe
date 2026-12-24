import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ContactNote } from './ContactNote.tsx';

describe('ContactNote', () => {
  afterEach(() => vi.useRealTimers());

  it('saves once typing rests', async () => {
    const onSave = vi.fn(async () => 'saved' as const);
    renderWithProviders(
      <ContactNote note={null} canWrite saving={false} onSave={onSave} />,
    );
    const field = await screen.findByTestId('contact-note');
    vi.useFakeTimers();
    fireEvent.change(field, { target: { value: 'Asked about pricing' } });
    expect(onSave).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(600));
    expect(onSave).toHaveBeenCalledWith({
      note: 'Asked about pricing',
      bases: [''],
      isUnsure: false,
    });
  });

  it('is read-only for a viewer', async () => {
    renderWithProviders(
      <ContactNote
        note="Hi"
        canWrite={false}
        saving={false}
        onSave={vi.fn(async () => 'saved' as const)}
      />,
    );
    expect(await screen.findByTestId('contact-note')).toHaveAttribute('readonly');
  });
});
