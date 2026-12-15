import { fireEvent, screen } from '@testing-library/react';
import { useFormContext, useWatch } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { BuilderValues } from '../../edit.contracts.ts';
import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { alsoStartFor, moreWaysFor, wayTrigger } from './also-start.model.ts';
import { AlsoStartFrom } from './AlsoStartFrom.tsx';

/** Shows the form's `alsoStartFrom`, so a test reads what Save would send. */
function Saved() {
  const { control } = useFormContext<BuilderValues>();
  const value = useWatch({ control, name: 'alsoStartFrom' });
  return <output data-testid="also-value">{value.join(',')}</output>;
}

function renderChips(trigger: string, values?: BuilderValues) {
  return renderWithProviders(
    <BuilderTestForm values={values}>
      <AlsoStartFrom trigger={trigger} />
      <Saved />
    </BuilderTestForm>,
  );
}

describe('AlsoStartFrom', () => {
  it('offers story reply and DM for a comment start, and toggles the form value', async () => {
    renderChips('comment');
    const story = await screen.findByTestId('builder-also-story_reply');
    const dm = await screen.findByTestId('builder-also-dm_keyword');
    expect(story).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(story);
    fireEvent.click(dm);
    expect(story).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('also-value')).toHaveTextContent('story_reply,dm');
    fireEvent.click(story);
    expect(screen.getByTestId('also-value')).toHaveTextContent(/^dm$/);
  });

  it('shows the saved ways as chosen', async () => {
    renderChips('comment', testValues('comment', { alsoStartFrom: ['dm'] }));
    expect(await screen.findByTestId('builder-also-dm_keyword')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('renders nothing for a start with no other ways', () => {
    const { container } = renderWithProviders(
      <BuilderTestForm>
        <AlsoStartFrom trigger="mention" />
      </BuilderTestForm>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe('also-start model', () => {
  it("follows magnozy-be's ways per start", () => {
    expect(moreWaysFor('comment')).toEqual(['story_reply', 'dm']);
    expect(moreWaysFor('story_reply')).toEqual(['dm']);
    expect(moreWaysFor('dm_keyword')).toEqual(['story_reply']);
    expect(moreWaysFor('mention')).toEqual([]);
    expect(wayTrigger('dm')).toBe('dm_keyword');
  });

  it('drops the ways a changed start no longer allows', () => {
    expect(alsoStartFor('story_reply', ['story_reply', 'dm'])).toEqual(['dm']);
    expect(alsoStartFor('mention', ['dm'])).toEqual([]);
  });
});
