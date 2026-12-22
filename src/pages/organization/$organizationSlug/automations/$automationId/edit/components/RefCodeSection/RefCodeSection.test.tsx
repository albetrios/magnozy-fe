import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { BuilderValues } from '../../edit.contracts.ts';
import { testValues } from '../BuilderSections/builder-test-values.ts';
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

const notifyMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/shared/notify/index.ts', () => ({ notify: notifyMock }));
vi.mock('qrcode', () => ({
  default: { toString: (text: string) => Promise.resolve(`<svg data-text="${text}" />`) },
}));

const URL = 'https://ig.me/m/studio?ref=summer';
const HINT = 'Name it, then save to get your link and QR code.';

function renderSaved(url: string | null = URL, disabled = false) {
  renderWithProviders(
    <BuilderTestForm values={testValues('ref_link', { refCode: 'summer' })}>
      <fieldset disabled={disabled}>
        <RefCodeSection saved={{ name: 'summer', url }} />
      </fieldset>
    </BuilderTestForm>,
  );
}

describe('RefCodeSection', () => {
  it('asks to save first while the name is new (bug 40)', async () => {
    renderWithProviders(
      <BuilderTestForm values={testValues('ref_link', { refCode: 'summer' })}>
        <RefCodeSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByText(HINT)).toBeInTheDocument();
    expect(screen.queryByTestId('builder-ref-link')).not.toBeInTheDocument();
  });

  it('shows the saved link, copies exactly it, and draws its QR code (bug 40)', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    renderSaved();
    expect(await screen.findByTestId('builder-ref-link')).toHaveTextContent(URL);
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();
    const qr = await screen.findByRole('figure');
    expect(qr).toHaveTextContent('QR code of your link');
    await waitFor(() =>
      expect(qr.querySelector('svg')).toHaveAttribute('data-text', URL),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(URL));
    await waitFor(() => expect(notifyMock.success).toHaveBeenCalledWith('Link copied'));
    writeText.mockRejectedValue(new Error('denied'));
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
    await waitFor(() =>
      expect(notifyMock.error).toHaveBeenCalledWith('Could not copy to clipboard'),
    );
    expect(notifyMock.success).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('takes the link away while the name is edited, and brings it back (bug 40)', async () => {
    renderSaved();
    const input = await screen.findByTestId('builder-ref-code');
    fireEvent.change(input, { target: { value: 'summer-sale' } });
    await waitFor(() =>
      expect(screen.queryByTestId('builder-ref-link')).not.toBeInTheDocument(),
    );
    expect(screen.getByText(HINT)).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'summer' } });
    expect(await screen.findByTestId('builder-ref-link')).toHaveTextContent(URL);
  });

  it('shows nothing when the account has no link to give (bug 40)', async () => {
    renderSaved(null);
    expect(await screen.findByTestId('builder-ref-code')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-ref-link')).not.toBeInTheDocument();
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();
  });

  it('keeps the link readable for a viewer, whose Copy cannot work (bug 40)', async () => {
    renderSaved(URL, true);
    expect(await screen.findByTestId('builder-ref-link')).toHaveClass('select-all');
    const copy = screen.getByTestId('builder-ref-link-copy');
    expect(copy).toBeDisabled();
    expect(copy).toHaveClass('disabled:hidden');
  });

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
