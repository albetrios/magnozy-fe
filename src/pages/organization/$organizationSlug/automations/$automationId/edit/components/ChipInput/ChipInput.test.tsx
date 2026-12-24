import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { addChip, addWords } from './chip-input.model.ts';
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

describe('addWords (#18)', () => {
  const limits = { max: 50, maxLength: 10 };

  it.each([
    ['price, cost, rate'],
    ['price،cost،rate'],
    ['price，cost，rate'],
    ['price、cost、rate'],
    ['price\ncost\r\nrate'],
    [' price ,, cost , PRICE,rate, '],
  ])('makes one word of each piece of %j', (typed) => {
    expect(addWords([], typed, limits)).toEqual({
      next: ['price', 'cost', 'rate'],
      left: '',
      refused: null,
    });
  });

  it('keeps a phrase whole, and a stored word with a comma as it is', () => {
    expect(addWords(['a, b'], 'how much', limits).next).toEqual(['a, b', 'how much']);
  });

  it('says a repeat only when nothing new came with it', () => {
    expect(addWords(['Price'], 'price, cost', limits)).toEqual({
      next: ['Price', 'cost'],
      left: '',
      refused: null,
    });
    expect(addWords(['Price'], 'price', limits).refused).toBe('duplicate');
  });

  it('hands back the pieces that are too long or over the limit', () => {
    expect(addWords([], 'price, elevenchars, cost', limits)).toEqual({
      next: ['price', 'cost'],
      left: 'elevenchars',
      refused: 'tooLong',
    });
    expect(addWords(['a'], 'b, c, d', { max: 2, maxLength: 10 })).toEqual({
      next: ['a', 'b'],
      left: 'c, d',
      refused: 'limit',
    });
  });
});

describe('ChipInput', () => {
  it('keeps the commas of a list that does not split', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ChipInput
        value={[]}
        onChange={onChange}
        placeholder=""
        label="Replies"
        removeLabel={(chip) => `Remove ${chip}`}
        max={5}
        maxLength={100}
        testId="chips"
      />,
    );
    const input = await screen.findByTestId('chips');
    fireEvent.change(input, { target: { value: 'Sent, check your DMs' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(['Sent, check your DMs']);
    expect(input).toHaveAttribute('maxlength', '100');
  });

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

  it('reads a word typed with a separate accent as the same chip (bug 9)', () => {
    expect(addChip(['caf\u00E9'], 'cafe\u0301', { max: 5 })).toEqual({
      refused: 'duplicate',
    });
  });
});
