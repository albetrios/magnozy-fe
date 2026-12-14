import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { FollowSection } from './FollowSection.tsx';

describe('FollowSection', () => {
  it('shows the gate fields once switched on', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { followOn: false })}>
        <FollowSection />
      </BuilderTestForm>,
    );
    expect(screen.queryByTestId('builder-follow-text')).not.toBeInTheDocument();
    fireEvent.click(await screen.findByTestId('builder-follow-switch'));
    expect(await screen.findByTestId('builder-follow-visit')).toHaveAttribute(
      'maxLength',
      '20',
    );
  });
});
