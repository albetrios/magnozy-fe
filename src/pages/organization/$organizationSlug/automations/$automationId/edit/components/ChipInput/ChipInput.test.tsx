import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { addChip } from './chip-input.model.ts';
import { ChipInput } from './ChipInput.tsx';

describe('addChip', () => {
  it('adds a trimmed chip', () => {
    expect(addChip(['a'], ' b ', { max: 5 })).toEqual({ next: ['a', 'b'] });
  });
  it('refuses empties, duplicates and a full list', () => {
    expect(addChip([], '  ', { max: 5 })).toEqual({ refused: 'empty' });
    expect(addChip(['Link'], 'link', { max: 5 })).toEqual({ refused: 'duplicate' });
    expect(addChip(['a'], 'b', { max: 1 })).toEqual({ refused: 'limit' });
  });
  it('lower-cases tags', () => {
    expect(addChip([], 'VIP', { max: 5, lowercase: true })).toEqual({ next: ['vip'] });
  });
});

describe('ChipInput', () => {
  it('adds on Enter and reports duplicates', async () => {
    const onChange = vi.fn();
    const onDuplicate = vi.fn();
    renderWithProviders(
      <ChipInput
        value={['link']}
        onChange={onChange}
        onDuplicate={onDuplicate}
        placeholder="Type"
        label="Words"
        removeLabel={(chip) => `Remove ${chip}`}
        max={50}
        maxLength={100}
        testId="chips"
      />,
    );
    const input = await screen.findByTestId('chips');
    fireEvent.change(input, { target: { value: 'price' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(['link', 'price']);
    fireEvent.change(input, { target: { value: 'LINK' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onDuplicate).toHaveBeenCalled();
  });

  it('removes a chip', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ChipInput
        value={['a', 'b']}
        onChange={onChange}
        placeholder=""
        label="Words"
        removeLabel={(chip) => `Remove ${chip}`}
        max={5}
        maxLength={10}
      />,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Remove a' }));
    expect(onChange).toHaveBeenCalledWith(['b']);
  });
});
