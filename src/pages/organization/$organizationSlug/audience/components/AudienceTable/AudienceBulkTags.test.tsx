import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AudienceBulkTags } from './AudienceBulkTags.tsx';

function renderTags() {
  const props = {
    onTypedChange: vi.fn(),
    onSubmitTyped: vi.fn(),
    onQuickTag: vi.fn(),
  };
  renderWithProviders(
    <AudienceBulkTags
      typed="vip"
      quickTags={[{ tag: 'lead', contact_count: 5 }]}
      tagTones={new Map([['lead', 'sage']])}
      {...props}
    />,
  );
  return props;
}

describe('AudienceBulkTags', () => {
  it('adds the typed tag on Enter and reports typing', async () => {
    const props = renderTags();
    const field = await screen.findByTestId('audience-bulk-bar-tag-input');
    fireEvent.change(field, { target: { value: 'gold' } });
    expect(props.onTypedChange).toHaveBeenCalledWith('gold');
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(props.onSubmitTyped).toHaveBeenCalled();
  });

  it('draws each quick tag in its colour with its count, and a tap adds it', async () => {
    const props = renderTags();
    const chip = await screen.findByTestId('audience-bulk-quick-tag-lead');
    expect(chip).toHaveClass('bg-tone-sage');
    expect(chip).toHaveTextContent('lead5');
    fireEvent.click(chip);
    expect(props.onQuickTag).toHaveBeenCalledWith('lead');
  });
});
