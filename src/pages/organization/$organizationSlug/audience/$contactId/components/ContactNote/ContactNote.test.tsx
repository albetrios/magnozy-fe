import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ContactNote } from './ContactNote.tsx';

describe('ContactNote', () => {
  afterEach(() => vi.useRealTimers());

  it('saves once typing rests', async () => {
    const onSave = vi.fn();
    renderWithProviders(
      <ContactNote note={null} canWrite saving={false} onSave={onSave} />,
    );
    const field = await screen.findByTestId('contact-note');
    vi.useFakeTimers();
    fireEvent.change(field, { target: { value: 'Asked about pricing' } });
    expect(onSave).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(onSave).toHaveBeenCalledWith('Asked about pricing');
  });

  it('is read-only for a viewer', async () => {
    renderWithProviders(
      <ContactNote note="Hi" canWrite={false} saving={false} onSave={vi.fn()} />,
    );
    expect(await screen.findByTestId('contact-note')).toHaveAttribute('readonly');
  });
});
