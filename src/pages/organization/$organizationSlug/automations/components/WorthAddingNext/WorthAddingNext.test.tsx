import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { WorthAddingNext } from './WorthAddingNext.tsx';

describe('WorthAddingNext', () => {
  it('starts a draft with the picked way to start', async () => {
    const onPick = vi.fn();
    renderWithProviders(
      <WorthAddingNext
        ideas={['first_message', 'story_mention']}
        handle="@nora"
        onPick={onPick}
      />,
    );
    await userEvent.click(await screen.findByTestId('automations-idea-story_mention'));
    expect(onPick).toHaveBeenCalledWith('story_mention');
  });
});
