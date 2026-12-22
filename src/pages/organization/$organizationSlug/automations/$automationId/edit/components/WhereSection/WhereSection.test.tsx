import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { WhereSection } from './WhereSection.tsx';

describe('WhereSection', () => {
  it('asks for the post when One post is picked', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <WhereSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-scope-specific'));
    expect(await screen.findByTestId('builder-post-id')).toBeInTheDocument();
  });

  it('asks for the start and end with date-and-time pickers for Between', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <WhereSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-scope-between'));
    expect(await screen.findByTestId('builder-target-starts-date')).toBeInTheDocument();
    expect(screen.getByTestId('builder-target-ends-date')).toBeInTheDocument();
    expect(screen.getByTestId('builder-target-starts-time')).toBeDisabled();
  });

  it('says under the box what a pasted link is not, and takes an ID with spaces (#20)', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <WhereSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-scope-specific'));
    const box = await screen.findByTestId('builder-post-id');
    expect(box).not.toBeInvalid();
    fireEvent.change(box, { target: { value: 'https://www.instagram.com/p/C1abc/' } });
    const error = await screen.findByTestId('builder-post-id-error');
    expect(error).toHaveTextContent(
      'A post ID is only numbers. Paste the ID, not the link.',
    );
    expect(box).toBeInvalid();
    expect(box).toHaveAccessibleDescription(error.textContent ?? '');
    // The link is no post: nothing shows as picked.
    expect(screen.queryByTestId('builder-post-picked')).not.toBeInTheDocument();
    fireEvent.change(box, { target: { value: ' 17890001 ' } });
    expect(screen.queryByTestId('builder-post-id-error')).not.toBeInTheDocument();
    expect(screen.getByTestId('builder-post-picked')).toBeInTheDocument();
  });
});
