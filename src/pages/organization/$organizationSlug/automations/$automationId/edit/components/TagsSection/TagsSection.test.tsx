import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { TagsSection } from './TagsSection.tsx';

describe('TagsSection', () => {
  it('lists the tags', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { tags: ['vip'] })}>
        <TagsSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByText('vip')).toBeInTheDocument();
  });
});
