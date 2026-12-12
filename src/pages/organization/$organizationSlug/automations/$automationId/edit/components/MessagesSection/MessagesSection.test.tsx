import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { MessagesSection } from './MessagesSection.tsx';

describe('MessagesSection', () => {
  it('adds a message and cycles its wait', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <MessagesSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-message-add'));
    expect(await screen.findByTestId('builder-message-1')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('builder-message-wait-1'));
    expect(screen.getByTestId('builder-message-wait-1')).toHaveTextContent(
      'After 1 minute',
    );
  });

  it('refuses a link that is not https', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <MessagesSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-message-add-link-0'));
    fireEvent.change(await screen.findByTestId('builder-link-title'), {
      target: { value: 'Shop' },
    });
    fireEvent.change(screen.getByTestId('builder-link-url'), {
      target: { value: 'www.shop.example' },
    });
    fireEvent.click(screen.getByTestId('builder-link-save'));
    expect(await screen.findByText('Links must start with https://')).toBeInTheDocument();
  });
});
