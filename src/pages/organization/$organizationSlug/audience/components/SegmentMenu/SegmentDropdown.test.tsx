import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ALL_SEGMENT, SegmentDropdown } from './SegmentDropdown.tsx';

const OPTIONS = [
  { id: ALL_SEGMENT, name: 'All', count: 9 },
  { id: 'seg_email', name: 'Gave email', count: 5 },
];

async function open() {
  await userEvent.click(screen.getByTestId('audience-segment'));
}

describe('SegmentDropdown', () => {
  it('shows the picked option with its count and picks another', async () => {
    const onPick = vi.fn();
    renderWithProviders(
      <SegmentDropdown
        options={OPTIONS}
        value={ALL_SEGMENT}
        customLabel="Custom filter"
        onPick={onPick}
        onSave={null}
        onRename={null}
        onDelete={null}
      />,
    );
    const trigger = await screen.findByTestId('audience-segment');
    expect(trigger).toHaveTextContent('All');
    expect(trigger).toHaveTextContent('9');
    await open();
    fireEvent.click(await screen.findByRole('menuitemradio', { name: /Gave email/ }));
    expect(onPick).toHaveBeenCalledWith('seg_email');
  });

  it('offers Save as segment for a custom filter', async () => {
    const onSave = vi.fn();
    renderWithProviders(
      <SegmentDropdown
        options={OPTIONS}
        value=""
        customLabel="Custom filter"
        onPick={vi.fn()}
        onSave={onSave}
        onRename={null}
        onDelete={null}
      />,
    );
    expect(await screen.findByTestId('audience-segment')).toHaveTextContent(
      'Custom filter',
    );
    await open();
    fireEvent.click(await screen.findByTestId('audience-segment-save'));
    expect(onSave).toHaveBeenCalled();
  });

  it('tints the trigger and clears from the × while a segment is on', async () => {
    const onClick = vi.fn();
    renderWithProviders(
      <SegmentDropdown
        options={OPTIONS}
        value="seg_email"
        customLabel="Custom filter"
        clear={{ label: 'Show all contacts', onClick }}
        onPick={vi.fn()}
        onSave={null}
        onRename={null}
        onDelete={null}
      />,
    );
    expect(await screen.findByTestId('audience-segment')).toHaveClass('bg-tone-mint');
    fireEvent.click(screen.getByRole('button', { name: 'Show all contacts' }));
    expect(onClick).toHaveBeenCalled();
  });
});
