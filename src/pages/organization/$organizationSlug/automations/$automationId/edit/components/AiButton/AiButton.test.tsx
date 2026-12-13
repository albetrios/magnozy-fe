import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AiButton } from './AiButton.tsx';

vi.mock('../../edit.api.ts', () => ({
  suggestWithAi: vi.fn(() => Promise.resolve(['price', 'info'])),
}));

describe('AiButton', () => {
  it('hands the suggestions to its section', async () => {
    const onSuggest = vi.fn();
    renderWithProviders(<AiButton target="keywords" onSuggest={onSuggest} />);
    fireEvent.click(await screen.findByTestId('builder-ai-keywords'));
    await waitFor(() => expect(onSuggest).toHaveBeenCalledWith(['price', 'info']));
  });

  it('stays still when disabled', async () => {
    renderWithProviders(<AiButton target="hello" onSuggest={vi.fn()} disabled />);
    expect(await screen.findByTestId('builder-ai-hello')).toBeDisabled();
  });
});
