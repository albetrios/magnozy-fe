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

  const typeFirst = async () => {
    renderWithProviders(
      <BuilderTestForm>
        <MessagesSection />
      </BuilderTestForm>,
    );
    const box = await screen.findByTestId('builder-message-text-0');
    fireEvent.change(box, { target: { value: 'My own words' } });
  };
  const addLink = async () => {
    fireEvent.click(screen.getByTestId('builder-message-add-link-0'));
    fireEvent.change(await screen.findByTestId('builder-link-title'), {
      target: { value: 'Shop' },
    });
    fireEvent.change(screen.getByTestId('builder-link-url'), {
      target: { value: 'https://a.com' },
    });
    fireEvent.click(screen.getByTestId('builder-link-save'));
    await screen.findByRole('button', { name: /remove.*shop/i, hidden: true });
  };

  it('keeps the typed words when a link is added, then removed (#16)', async () => {
    await typeFirst();
    await addLink();
    expect(screen.getByTestId('builder-message-text-0')).toHaveValue('My own words');
    fireEvent.change(screen.getByTestId('builder-message-text-0'), {
      target: { value: 'Newer words' },
    });
    fireEvent.click(screen.getByRole('button', { name: /remove.*shop/i, hidden: true }));
    expect(screen.queryByText('https://a.com')).not.toBeInTheDocument();
    expect(screen.getByTestId('builder-message-text-0')).toHaveValue('Newer words');
  });

  it('keeps the typed words when the wait changes (#16)', async () => {
    await typeFirst();
    fireEvent.click(screen.getByTestId('builder-message-wait-0'));
    expect(screen.getByTestId('builder-message-wait-0')).toHaveTextContent(
      'After 1 minute',
    );
    expect(screen.getByTestId('builder-message-text-0')).toHaveValue('My own words');
  });
});
