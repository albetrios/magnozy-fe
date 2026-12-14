import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PhoneFrame } from './PhoneFrame.tsx';

describe('PhoneFrame', () => {
  it('names the dry-run step under the island', async () => {
    renderWithProviders(
      <PhoneFrame stage="comments" kind="post">
        <p>screen</p>
      </PhoneFrame>,
    );
    expect(await screen.findByTestId('builder-dry-chip')).toHaveTextContent(
      'Comment detected',
    );
  });

  it('shows no chip when idle', async () => {
    renderWithProviders(
      <PhoneFrame stage={null} kind="post">
        <p>screen</p>
      </PhoneFrame>,
    );
    expect(await screen.findByText('screen')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-dry-chip')).not.toBeInTheDocument();
  });
});
