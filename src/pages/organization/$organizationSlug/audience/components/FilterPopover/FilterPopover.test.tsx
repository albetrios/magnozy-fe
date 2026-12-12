import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { FilterPopover } from './FilterPopover.tsx';

describe('FilterPopover', () => {
  it('adds a rule at its defaults and opens its fields', async () => {
    const onRulesChange = vi.fn();
    const onEditingChange = vi.fn();
    renderWithProviders(
      <FilterPopover
        rules={[]}
        tags={[]}
        onRulesChange={onRulesChange}
        open
        onOpenChange={vi.fn()}
        editing={null}
        onEditingChange={onEditingChange}
      />,
    );
    fireEvent.click(await screen.findByTestId('audience-rule-email'));
    expect(onRulesChange).toHaveBeenCalledWith([{ kind: 'email', value: 'has' }]);
    expect(onEditingChange).toHaveBeenCalledWith('email');
  });

  it('changes and removes the rule being set', async () => {
    const onRulesChange = vi.fn();
    renderWithProviders(
      <FilterPopover
        rules={[{ kind: 'followsYou', value: 'yes' }]}
        tags={[]}
        onRulesChange={onRulesChange}
        open
        onOpenChange={vi.fn()}
        editing="followsYou"
        onEditingChange={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('audience-rule-followsYou-no'));
    expect(onRulesChange).toHaveBeenCalledWith([{ kind: 'followsYou', value: 'no' }]);
    fireEvent.click(screen.getByTestId('audience-rule-remove'));
    expect(onRulesChange).toHaveBeenLastCalledWith([]);
  });
});
