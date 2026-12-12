import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { PublicReplySection } from './PublicReplySection.tsx';

describe('PublicReplySection', () => {
  it('hides the lines when switched off', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { publicReplyOn: true })}>
        <PublicReplySection />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-public-replies')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('builder-public-reply-switch'));
    expect(screen.queryByTestId('builder-public-replies')).not.toBeInTheDocument();
  });
});
