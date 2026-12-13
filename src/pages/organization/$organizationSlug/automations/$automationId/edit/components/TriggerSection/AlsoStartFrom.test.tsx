import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { moreWaysFor } from './also-start.model.ts';
import { AlsoStartFrom } from './AlsoStartFrom.tsx';

describe('AlsoStartFrom', () => {
  it('offers story reply and DM for a comment start and toggles a chip', async () => {
    renderWithProviders(<AlsoStartFrom trigger="comment" />);
    const story = await screen.findByTestId('builder-also-story_reply');
    expect(await screen.findByTestId('builder-also-dm_keyword')).toBeInTheDocument();
    expect(story).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(story);
    expect(story).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders nothing for a start with no other ways', async () => {
    const { container } = renderWithProviders(<AlsoStartFrom trigger="mention" />);
    expect(container).toBeEmptyDOMElement();
    expect(moreWaysFor('dm_keyword')).toEqual(['story_reply']);
  });
});
