import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ActiveRules } from './ActiveRules.tsx';

describe('ActiveRules', () => {
  it('renders nothing with no rules', async () => {
    renderWithProviders(
      <div data-testid="host">
        <ActiveRules rules={[]} onEdit={vi.fn()} onRemove={vi.fn()} onClear={vi.fn()} />
      </div>,
    );
    expect(await screen.findByTestId('host')).toBeEmptyDOMElement();
    expect(screen.queryByTestId('audience-rules')).not.toBeInTheDocument();
  });

  it('edits, removes and clears rules', async () => {
    const onEdit = vi.fn();
    const onClear = vi.fn();
    renderWithProviders(
      <ActiveRules
        rules={[{ kind: 'email', value: 'has' }]}
        onEdit={onEdit}
        onRemove={vi.fn()}
        onClear={onClear}
      />,
    );
    fireEvent.click(await screen.findByTestId('audience-rule-email-chip'));
    expect(onEdit).toHaveBeenCalledWith('email');
    fireEvent.click(screen.getByTestId('audience-rules-clear'));
    expect(onClear).toHaveBeenCalled();
  });
});
