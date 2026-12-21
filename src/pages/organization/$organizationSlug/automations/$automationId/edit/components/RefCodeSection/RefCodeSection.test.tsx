import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { BuilderValues } from '../../edit.contracts.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { RefCodeSection } from './RefCodeSection.tsx';

const LINK_NAME_RULE = 'Use 1 to 64 letters, digits, "_", "=" or "-".';

/** Hands the test the form's `setError`, as a refused save calls it. */
function ErrorSetter({ onReady }: { onReady: (set: () => void) => void }) {
  const { setError } = useFormContext<BuilderValues>();
  useEffect(() => {
    onReady(() => setError('refCode', { type: 'server', message: LINK_NAME_RULE }));
  }, [onReady, setError]);
  return null;
}

describe('RefCodeSection', () => {
  it('caps the code at 64 characters', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <RefCodeSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-ref-code')).toHaveAttribute(
      'maxLength',
      '64',
    );
  });

  it("shows the server's message under the link name (#42)", async () => {
    let refuse = () => {};
    renderWithProviders(
      <BuilderTestForm>
        <RefCodeSection />
        <ErrorSetter
          onReady={(set) => {
            refuse = set;
          }}
        />
      </BuilderTestForm>,
    );
    const input = await screen.findByTestId('builder-ref-code');
    expect(screen.queryByTestId('builder-ref-code-error')).not.toBeInTheDocument();
    act(() => refuse());
    const message = await screen.findByTestId('builder-ref-code-error');
    expect(message).toHaveTextContent(LINK_NAME_RULE);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', message.id);
  });

  it("drops the server's message once the link name changes (#42)", async () => {
    let refuse = () => {};
    renderWithProviders(
      <BuilderTestForm>
        <RefCodeSection />
        <ErrorSetter
          onReady={(set) => {
            refuse = set;
          }}
        />
      </BuilderTestForm>,
    );
    const input = await screen.findByTestId('builder-ref-code');
    act(() => refuse());
    expect(await screen.findByTestId('builder-ref-code-error')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'summer-sale' } });

    await waitFor(() =>
      expect(screen.queryByTestId('builder-ref-code-error')).not.toBeInTheDocument(),
    );
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
    expect(input).not.toHaveAttribute('aria-describedby');
  });
});
