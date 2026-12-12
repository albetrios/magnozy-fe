import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { tagFixture } from '../../shared/audience.fixtures.ts';
import { RuleEditor } from './RuleEditor.tsx';

describe('RuleEditor', () => {
  it('toggles a tag into a tags rule', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <RuleEditor
        rule={{ kind: 'tags', match: 'any', values: [] }}
        tags={[tagFixture()]}
        onChange={onChange}
      />,
    );
    fireEvent.click(await screen.findByRole('button', { name: /vip/ }));
    expect(onChange).toHaveBeenCalledWith({
      kind: 'tags',
      match: 'any',
      values: ['vip'],
    });
  });
});
