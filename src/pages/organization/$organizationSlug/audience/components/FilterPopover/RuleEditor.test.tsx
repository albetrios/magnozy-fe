import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { tagFixture } from '../../shared/audience.fixtures.ts';
import type { AudienceRule } from '../../shared/audience-filters.ts';
import { RuleEditor } from './RuleEditor.tsx';

vi.mock('@/shared/hooks/useViewportTier/index.ts', () => ({
  useViewportTier: () => 'desktop',
}));

function propertyRule(
  type: 'date' | 'number' | 'text' | 'one_of',
  value = '',
): AudienceRule {
  return {
    kind: 'prop-cprop_1',
    propertyId: 'cprop_1',
    label: 'Birthday',
    type,
    operator: type === 'date' ? 'after' : 'is',
    value,
  };
}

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

  it('picks an automation from the dropdown, and back to any', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <RuleEditor
        rule={{ kind: 'engClick', days: 7, automationId: '' }}
        tags={[]}
        automations={[{ id: 'auto_1', name: 'Welcome flow' }]}
        onChange={onChange}
      />,
    );
    const trigger = await screen.findByTestId('audience-rule-engClick-automation');
    await user.click(trigger);
    await user.click(await screen.findByRole('option', { name: 'Welcome flow' }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ automationId: 'auto_1', automationName: 'Welcome flow' }),
    );
  });

  it('picks a post for a commented rule, labelled by its caption', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <RuleEditor
        rule={{ kind: 'engComment', days: 7, post: '' }}
        tags={[]}
        media={[
          {
            instagram_media_id: 'media_1',
            kind: 'post',
            caption: 'Summer   sale',
            published_at: null,
          },
        ]}
        onChange={onChange}
      />,
    );
    await user.click(await screen.findByTestId('audience-rule-engComment-post'));
    await user.click(await screen.findByRole('option', { name: 'Summer sale' }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ post: 'media_1', postName: 'Summer sale' }),
    );
    // The way to a post published after the list was last read.
    expect(
      screen.getByRole('button', { name: 'Refresh posts from Instagram' }),
    ).toBeInTheDocument();
  });

  it('picks one of a list property’s options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <RuleEditor
        rule={propertyRule('one_of')}
        tags={[]}
        properties={[
          {
            id: 'cprop_1',
            label: 'Birthday',
            type: 'one_of',
            key: 'tier',
            options: [{ value: 'gold', label: 'Gold' }],
          },
        ]}
        onChange={onChange}
      />,
    );
    await user.click(await screen.findByTestId('audience-rule-prop-cprop_1-value'));
    await user.click(await screen.findByRole('option', { name: 'Gold' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'gold' }));
  });

  it('picks a date property’s value with the date picker', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <RuleEditor rule={propertyRule('date')} tags={[]} onChange={onChange} />,
    );
    await user.click(await screen.findByTestId('audience-rule-prop-cprop_1-value'));
    const panel = await screen.findByTestId('audience-rule-prop-cprop_1-value-panel');
    const [first] = within(panel).getAllByRole('option');
    if (!first) throw new Error('no date options');
    await user.click(first);
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) }),
    );
  });

  it('types a number property’s value into a number field', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <RuleEditor rule={propertyRule('number')} tags={[]} onChange={onChange} />,
    );
    const input = await screen.findByTestId('audience-rule-prop-cprop_1-value');
    expect(input).toHaveAttribute('type', 'number');
    fireEvent.change(input, { target: { value: '12' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '12' }));
  });

  it.each([
    ['firstSeen', 365],
    ['engClick', 90],
  ] as const)(
    'cuts a custom %s window to the longest asked, %i days',
    async (kind, longest) => {
      const onChange = vi.fn();
      renderWithProviders(
        <RuleEditor
          rule={{ kind, days: 14, custom: true, automationId: '', post: '' }}
          tags={[]}
          onChange={onChange}
        />,
      );
      const input = await screen.findByTestId(`audience-rule-${kind}-value`);
      expect(input).toHaveAttribute('max', String(longest));
      fireEvent.change(input, { target: { value: '500' } });
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ days: longest }),
      );
      // Leaving the field shows the days that are asked, not what was typed.
      fireEvent.blur(input);
      expect(input).toHaveValue(14);
    },
  );
});
