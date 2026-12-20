import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { axeForDialog } from '@/tests/utils/axe-for-dialog.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const { stepUpWithEmailCode, stepUpWithTotp, sendCode, useMfaStatusMock } = vi.hoisted(
  () => ({
    stepUpWithEmailCode: vi.fn(),
    stepUpWithTotp: vi.fn(),
    sendCode: vi.fn(),
    useMfaStatusMock: vi.fn(),
  }),
);
vi.mock('@/shared/api/step-up-api.ts', () => ({
  stepUpWithEmailCode,
  stepUpWithTotp,
  isStepUpRequiredError: vi.fn(),
}));
vi.mock('@/shared/api/auth-api.ts', () => ({
  authApi: { emailVerificationCodeSend: sendCode },
}));
vi.mock('@/shared/hooks/useMfa/index.ts', () => ({
  useMfaStatus: useMfaStatusMock,
}));

import { StepUpDialog } from './StepUpDialog.tsx';

/** Opens the drawer (its dirty guard needs the router — the helper brings a query client too). */
function renderDialog(props: Partial<Parameters<typeof StepUpDialog>[0]> = {}) {
  const onVerified = vi.fn();
  const utils = renderWithProviders(
    <StepUpDialog open onOpenChange={vi.fn()} onVerified={onVerified} {...props} />,
  );
  return { ...utils, onVerified };
}

beforeEach(() => {
  vi.resetAllMocks();
  useAuthStore.setState({
    user: { id: 'usr_1', email: 'you@acme.test', role: 'user' } as never,
    isAuthenticated: true,
  });
  useMfaStatusMock.mockReturnValue({ data: false, isPending: false });
  sendCode.mockResolvedValue({});
});

describe('StepUpDialog', () => {
  it('is the centred “Confirm it’s you” card: named, Cancel closes, Verify in its footer', async () => {
    const onOpenChange = vi.fn();
    renderDialog({ onOpenChange });

    const card = await screen.findByTestId('step-up-dialog');
    expect(screen.getByRole('alertdialog', { name: 'Confirm it’s you' })).toBe(card);
    await screen.findByTestId('step-up-code');
    expect(screen.getByTestId('step-up-submit')).toHaveTextContent('Verify');
    expect(screen.getByTestId('step-up-submit')).toHaveAttribute('type', 'submit');
    expect(await axeForDialog(card)).toHaveNoViolations();

    const cancel = screen.getByTestId('step-up-dialog-dismiss');
    expect(cancel).toHaveTextContent('Cancel');
    cancel.click();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('verifies on Enter in the factor’s field — the footer button submits its form', async () => {
    useMfaStatusMock.mockReturnValue({ data: true, isPending: false });
    stepUpWithTotp.mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { onVerified } = renderDialog();

    await user.type(await screen.findByTestId('step-up-code'), '123456{Enter}');

    await waitFor(() => expect(stepUpWithTotp).toHaveBeenCalledWith('123456'));
    expect(onVerified).toHaveBeenCalledTimes(1);
  });

  it('draws the loading factor as the design’s flat bars, not a pulse', async () => {
    useMfaStatusMock.mockReturnValue({ data: undefined, isPending: true });
    renderDialog();

    const loading = await screen.findByTestId('step-up-loading');
    expect(loading.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(2);
    expect(loading.querySelector('.animate-pulse')).toBeNull();
  });

  it('without 2FA: auto-sends the email code and verifies with it', async () => {
    stepUpWithEmailCode.mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { onVerified } = renderDialog();

    // Email factor resolved → the code is sent to the signed-in address once.
    await waitFor(() => expect(sendCode).toHaveBeenCalledWith('you@acme.test'));
    await waitFor(() =>
      expect(screen.getByTestId('step-up-resend')).toHaveAttribute(
        'data-code-sent',
        'true',
      ),
    );

    await user.type(screen.getByTestId('step-up-code'), '123456');
    await user.click(screen.getByTestId('step-up-submit'));

    await waitFor(() => expect(stepUpWithEmailCode).toHaveBeenCalledWith('123456'));
    expect(onVerified).toHaveBeenCalledTimes(1);
  });

  it.each(['sign out a device', 'delete the workspace', 'remove two-step verification'])(
    'without 2FA, asks for the emailed code — never a password — to %s (Round 2 #26)',
    async (action) => {
      renderDialog({ action });

      expect(await screen.findByTestId('step-up-code')).toBeInTheDocument();
      expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument();
      expect(screen.getByTestId('step-up-dialog')).toHaveTextContent(
        `Enter the 6-digit code we email to you@acme.test before you ${action}.`,
      );
      await waitFor(() => expect(sendCode).toHaveBeenCalledWith('you@acme.test'));
    },
  );

  it('MFA account: verifies a TOTP code via /auth/me/mfa/verify', async () => {
    useMfaStatusMock.mockReturnValue({ data: true, isPending: false });
    stepUpWithTotp.mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { onVerified } = renderDialog();

    await user.type(await screen.findByTestId('step-up-code'), '123456');
    await user.click(screen.getByTestId('step-up-submit'));

    await waitFor(() => expect(stepUpWithTotp).toHaveBeenCalledWith('123456'));
    expect(onVerified).toHaveBeenCalledTimes(1);
  });

  it('asks a 2FA person for the emailed code when the server names it, and says why (Round 2 #27)', async () => {
    useMfaStatusMock.mockReturnValue({ data: true, isPending: false });
    stepUpWithEmailCode.mockResolvedValue(undefined);
    const user = userEvent.setup();
    const { onVerified } = renderDialog({
      requiredFactor: 'email',
      action: 'sign out a device',
    });

    await waitFor(() => expect(sendCode).toHaveBeenCalledWith('you@acme.test'));
    expect(screen.getByTestId('step-up-dialog')).toHaveTextContent(
      'Your authenticator app was added less than 3 days ago, so enter the 6-digit code we email to you@acme.test before you sign out a device.',
    );
    await user.type(screen.getByTestId('step-up-code'), '123456');
    await user.click(screen.getByTestId('step-up-submit'));

    await waitFor(() => expect(stepUpWithEmailCode).toHaveBeenCalledWith('123456'));
    expect(stepUpWithTotp).not.toHaveBeenCalled();
    expect(onVerified).toHaveBeenCalledWith('email');
  });

  it('shows an inline error and keeps the dialog open when verification fails', async () => {
    stepUpWithEmailCode.mockRejectedValue(new Error('401'));
    const user = userEvent.setup();
    const { onVerified } = renderDialog();

    await waitFor(() => expect(sendCode).toHaveBeenCalled());
    await user.type(screen.getByTestId('step-up-code'), '999999');
    await user.click(screen.getByTestId('step-up-submit'));

    expect(await screen.findByTestId('step-up-error')).toBeInTheDocument();
    expect(onVerified).not.toHaveBeenCalled();
  });

  // ── SET-9: no factor is chosen until the 2FA read has answered ────────────

  it('sends no email while the MFA status is still loading', async () => {
    // Regression: `data ?? false` read as "no second factor", so an MFA user
    // was pushed down the email branch — a verification email they should never
    // have received — and the field then swapped to TOTP under their cursor.
    useMfaStatusMock.mockReturnValue({ data: undefined, isPending: true });
    renderDialog();

    expect(await screen.findByTestId('step-up-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('step-up-code')).not.toBeInTheDocument();
    expect(sendCode).not.toHaveBeenCalled();
    expect(screen.getByTestId('step-up-submit')).toBeDisabled();
  });

  it('goes straight to the TOTP field once the MFA status lands', async () => {
    useMfaStatusMock.mockReturnValue({ data: true, isPending: false });
    renderDialog();

    expect(await screen.findByTestId('step-up-code')).toBeInTheDocument();
    // The email branch was never entered, so no code was sent.
    expect(sendCode).not.toHaveBeenCalled();
    expect(screen.queryByTestId('step-up-loading')).not.toBeInTheDocument();
  });

  // ── SET-9 (completed): one gesture, one write, and a busy button ─────────

  it('verifies once when the submit is double-pressed', async () => {
    // `disabled={submitting}` only lands a render later, so a fast second press
    // (or Enter held for a beat) fires a SECOND step-up attempt against a
    // rate-limited endpoint. The guard is a ref, so it flips inside the first.
    useMfaStatusMock.mockReturnValue({ data: true, isPending: false });
    let release: (() => void) | undefined;
    stepUpWithTotp.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const user = userEvent.setup();
    renderDialog();

    const input = await screen.findByTestId('step-up-code');
    await user.type(input, '123456');
    const submit = screen.getByTestId('step-up-submit');

    // Both dispatched in ONE act(), before React can re-render the disable.
    act(() => {
      submit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      submit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(stepUpWithTotp).toHaveBeenCalledTimes(1);
    // The drawer's busy primary: its own words, and every exit held meanwhile.
    expect(submit).toHaveAttribute('aria-busy', 'true');
    expect(submit).toHaveTextContent('Verifying…');
    expect(screen.getByTestId('step-up-dialog-dismiss')).toBeDisabled();

    await act(async () => release?.());
    expect(stepUpWithTotp).toHaveBeenCalledTimes(1);
  });

  it('sends one email when resend is double-clicked', async () => {
    // The same rule on the other write this dialog can start — and this one
    // lands in the user's inbox (SET-9).
    let release: ((value: unknown) => void) | undefined;
    sendCode.mockImplementation(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );
    renderDialog();

    const resend = await screen.findByTestId('step-up-resend');
    // The auto-send already fired once for this open.
    expect(sendCode).toHaveBeenCalledTimes(1);

    act(() => {
      resend.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      resend.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    // Still the auto-send only: a send was already in flight.
    expect(sendCode).toHaveBeenCalledTimes(1);
    // The auto-send's busy render is queued on React's scheduler, outside the
    // act() above, so a loaded runner can read it a tick late: wait for it.
    await waitFor(() =>
      expect(screen.getByTestId('step-up-resend')).toHaveAttribute('aria-busy', 'true'),
    );
    expect(sendCode).toHaveBeenCalledTimes(1);

    await act(async () => release?.({}));
  });

  it('says the send failed, not that the code was wrong', async () => {
    // Regression: a failed SEND surfaced "That didn't match. Please try again."
    // — an answer about a code the user has not typed yet.
    sendCode.mockRejectedValue(new Error('smtp down'));
    renderDialog();

    const error = await screen.findByTestId('step-up-error');
    expect(error).toHaveTextContent(/couldn't send/i);
    expect(error).not.toHaveTextContent(/match/i);
  });

  // ── SET-25: a failed SEND does not claim the code was wrong ──────────────

  it('shows the send failure with a resend action, and no "we emailed you" line', async () => {
    // Regression: the send-failure path reused the "that didn't match" copy, and
    // the "We emailed a 6-character code to …" line sat right under it — two
    // statements that cannot both be true.
    sendCode.mockRejectedValue(new Error('smtp down'));
    renderDialog();

    const error = await screen.findByTestId('step-up-error');
    expect(error).toHaveTextContent(/couldn't send/i);
    expect(screen.getByTestId('step-up-resend')).not.toHaveAttribute('data-code-sent');
    // …and the way out is right there.
    expect(screen.getByTestId('step-up-resend')).toBeEnabled();
  });

  it('says it once: the body names the address, no second "we emailed" line', async () => {
    renderDialog();

    await waitFor(() =>
      expect(screen.getByTestId('step-up-resend')).toHaveAttribute(
        'data-code-sent',
        'true',
      ),
    );
    expect(screen.getByTestId('step-up-dialog')).toHaveTextContent(/you@acme\.test/);
    expect(screen.getByTestId('step-up-resend')).toHaveTextContent('Resend code');
    expect(screen.queryByText('Code sent')).not.toBeInTheDocument();
  });

  it('waits out a "too soon" refusal, says so, then sends the code itself', async () => {
    // A fresh email-code session: the sign-in code went out under 60s ago, so
    // magnozy-be answers 429 code_resend_too_soon with a Retry-After.
    sendCode
      .mockRejectedValueOnce(
        new HttpError('too soon', 429, '/auth/email/send-code', 'POST', {}, 2),
      )
      .mockResolvedValue({});
    renderDialog();

    const error = await screen.findByTestId('step-up-error');
    expect(error).toHaveTextContent(/fresh one in 2 seconds/i);
    expect(error).not.toHaveTextContent(/couldn't send/i);

    await waitFor(() => expect(sendCode).toHaveBeenCalledTimes(2), { timeout: 4000 });
    await waitFor(() => expect(screen.queryByTestId('step-up-error')).toBeNull());
  });

  // ── SET-25 (follow-up): the failure uses the house error surface ─────────

  it('shows the failure on the shared error card, not as a bare sentence', async () => {
    // A red line of text under the field reads as a hint. The sign-in form's
    // FormError — tinted card, icon, role="alert" — reads as the thing that
    // went wrong, and it is the surface users already know from that screen.
    sendCode.mockRejectedValue(new Error('smtp down'));
    renderDialog();

    const error = await screen.findByTestId('step-up-error');
    expect(error).toHaveAttribute('role', 'alert');
    // FormError's tint: the design's danger soft (L-65).
    expect(error).toHaveClass('bg-destructive-tint');
    expect(error.querySelector('svg')).not.toBeNull();
  });
});
