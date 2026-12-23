import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { HelloSection } from './HelloSection.tsx';

describe('HelloSection', () => {
  it('adds a link button with an address field', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { helloOn: true })}>
        <HelloSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-hello-add'));
    expect(await screen.findByTestId('builder-hello-url-1')).toBeInTheDocument();
  });

  it('renames a button, switches it to the next step, and removes it', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { helloOn: true })}>
        <HelloSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-hello-add'));
    const title = await screen.findByTestId('builder-hello-button-1');
    fireEvent.change(title, { target: { value: 'Shop now' } });
    expect(title).toHaveValue('Shop now');

    const next = screen.getByTestId('builder-hello-action-1-next');
    fireEvent.click(next);
    expect(next).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByTestId('builder-hello-url-1')).not.toBeInTheDocument();

    const removes = screen.getAllByRole('button', { name: /remove/i });
    const last = removes.at(-1);
    if (!last) throw new Error('no remove button');
    fireEvent.click(last);
    expect(screen.queryByTestId('builder-hello-button-1')).not.toBeInTheDocument();
  });

  it('starts an empty hello with the starter words and button, and keeps written ones', async () => {
    const { unmount } = renderWithProviders(
      <BuilderTestForm
        values={testValues('comment', {
          helloOn: false,
          helloText: '',
          helloButtons: [],
        })}
      >
        <HelloSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-hello-switch'));
    expect(screen.getByTestId('builder-hello-text')).not.toHaveValue('');
    expect(screen.getByTestId('builder-hello-button-0')).not.toHaveValue('');
    expect(screen.getByTestId('builder-hello-action-0-next')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    unmount();
    renderWithProviders(
      <BuilderTestForm values={testValues('comment', { helloOn: false })}>
        <HelloSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-hello-switch'));
    expect(screen.getByTestId('builder-hello-text')).toHaveValue('Hi');
  });
});
