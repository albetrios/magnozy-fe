import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { mapApiError } from '@/shared/errors/errorHandler.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const {
  useMfaStatusMock,
  beginMutateAsync,
  confirmMutateAsync,
  disableMutateAsync,
  usePasskeysMock,
  registerMutateAsync,
  removePasskeyMutate,
  passkeysCardCrashes,
  useSignInMethodsMock,
  removeMethodMutateAsync,
  useTrustedDevicesMock,
  revokeDeviceMutateAsync,
  revokeAllMutateAsync,
  regenerateMutateAsync,
  startProviderLinkMock,
  notifyMock,
} = vi.hoisted(() => ({
  useMfaStatusMock: vi.fn(),
  beginMutateAsync: vi.fn(),
  confirmMutateAsync: vi.fn(),
  disableMutateAsync: vi.fn(),
  usePasskeysMock: vi.fn(),
  registerMutateAsync: vi.fn(),
  removePasskeyMutate: vi.fn(),
  /** Per-test switch: make the passkeys CARD throw (nothing else does). */
  passkeysCardCrashes: { value: false },
  useSignInMethodsMock: vi.fn(),
  removeMethodMutateAsync: vi.fn(),
  useTrustedDevicesMock: vi.fn(),
  revokeDeviceMutateAsync: vi.fn(),
  revokeAllMutateAsync: vi.fn(),
  regenerateMutateAsync: vi.fn(),
  startProviderLinkMock: vi.fn(),
  notifyMock: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));
vi.mock('@/shared/hooks/useMfa/index.ts', () => ({
  useMfaStatus: useMfaStatusMock,
  useBeginMfaEnrollment: () => ({ mutateAsync: beginMutateAsync, isPending: false }),
  useConfirmMfaEnrollment: () => ({ mutateAsync: confirmMutateAsync, isPending: false }),
  useDisableMfa: () => ({ mutateAsync: disableMutateAsync, isPending: false }),
}));
vi.mock('@/shared/hooks/usePasskeys/index.ts', () => ({
  usePasskeys: usePasskeysMock,
  useRegisterPasskey: () => ({ mutateAsync: registerMutateAsync, isPending: false }),
  useRemovePasskey: () => {
    // Only the passkeys card calls this hook, so it is the one throw that
    // starts INSIDE that card and nowhere else.
    if (passkeysCardCrashes.value) throw new Error('passkeys card exploded');
    return { mutateAsync: removePasskeyMutate, isPending: false };
  },
}));
vi.mock('./security/useSecurityQueries.ts', () => ({
  useSignInMethods: useSignInMethodsMock,
  useRemoveSignInMethod: () => ({ mutateAsync: removeMethodMutateAsync }),
  useTrustedDevices: useTrustedDevicesMock,
  useRevokeTrustedDevice: () => ({ mutateAsync: revokeDeviceMutateAsync }),
  useRevokeAllTrustedDevices: () => ({ mutateAsync: revokeAllMutateAsync }),
  useRegenerateRecoveryCodes: () => ({ mutateAsync: regenerateMutateAsync }),
}));
vi.mock('./security/security-api.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  startProviderLink: startProviderLinkMock,
}));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: { user: { email: 'you@acme.test' } } }),
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: notifyMock }));
// The re-auth dialog has its own suite — stub it to a button that verifies, so
// this one exercises the guard wiring rather than the dialog's internals.
vi.mock('@/shared/components/StepUpDialog/StepUpDialog.tsx', () => ({
  StepUpDialog: ({
    onVerified,
    allowEmailCode,
  }: {
    onVerified: () => void;
    allowEmailCode?: boolean;
  }) => (
    <button
      type="button"
      data-testid="stub-step-up"
      data-allow-email={String(allowEmailCode)}
      onClick={onVerified}
    >
      verify
    </button>
  ),
}));

import { AccountSecurityPanel } from './AccountSecurityPanel.tsx';

const S = SETTINGS_KEYS.security;
const P = SETTINGS_KEYS.security.page;

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const stepUpError = (path: string, method = 'DELETE') =>
  new HttpError('Recent step-up authentication is required', 403, path, method);

/** Mounts the panel and waits for it. */
async function renderPanel() {
  const view = renderWithProviders(<AccountSecurityPanel />);
  await screen.findByTestId('settings-section-security');
  return view;
}

/**
 * Query results shaped the way the panel reads them. `{ data }` alone is exactly
 * how SET-3 hid: `data ?? false` looks identical whether the answer is "off", "still
 * loading" or "the read failed".
 */
const refetchMfa = vi.fn();
const refetchPasskeys = vi.fn();
const querySuccess = (data: unknown) => ({
  data,
  isSuccess: true,
  isPending: false,
  isError: false,
  isFetching: false,
  refetch: vi.fn(),
});
const queryPending = () => ({
  data: undefined,
  isSuccess: false,
  isPending: true,
  isError: false,
  isFetching: true,
  refetch: vi.fn(),
});
const queryFailed = (refetch: () => void) => ({
  data: undefined,
  isSuccess: false,
  isPending: false,
  isError: true,
  isFetching: false,
  refetch,
});

const PASSKEY = {
  id: 'pk_1',
  name: null,
  synced: true,
  createdAt: '2026-02-10T10:00:00.000Z',
  lastUsedAt: null,
};
const GOOGLE_METHOD = {
  id: 'am_google',
  methodType: 'OAUTH',
  provider: 'google',
  linkedAt: '2026-03-01T10:00:00.000Z',
};
const DEVICE = {
  id: 'td_1',
  browser: 'Chrome',
  device: 'macOS',
  isCurrent: false,
  expiresAt: '2026-12-30T10:00:00.000Z',
};

beforeEach(() => {
  vi.resetAllMocks();
  useMfaStatusMock.mockReturnValue({ ...querySuccess(false), refetch: refetchMfa });
  beginMutateAsync.mockResolvedValue({
    secret: 'JBSWY3DPEHPK3PXP',
    otpauthUri: 'otpauth://totp/Core:you?secret=JBSWY3DPEHPK3PXP&issuer=Core',
  });
  confirmMutateAsync.mockResolvedValue({ recoveryCodes: ['AAAA-1111', 'BBBB-2222'] });
  disableMutateAsync.mockResolvedValue(undefined);
  usePasskeysMock.mockReturnValue({
    ...querySuccess([PASSKEY]),
    refetch: refetchPasskeys,
  });
  registerMutateAsync.mockResolvedValue(undefined);
  removePasskeyMutate.mockResolvedValue(undefined);
  useSignInMethodsMock.mockReturnValue(querySuccess([]));
  removeMethodMutateAsync.mockResolvedValue(undefined);
  useTrustedDevicesMock.mockReturnValue(querySuccess([]));
  revokeDeviceMutateAsync.mockResolvedValue(undefined);
  revokeAllMutateAsync.mockResolvedValue(undefined);
  regenerateMutateAsync.mockResolvedValue(['CCCC-3333']);
  startProviderLinkMock.mockResolvedValue('https://accounts.example.test/o/oauth2');
  passkeysCardCrashes.value = false;
});

describe('AccountSecurityPanel', () => {
  it('renders the four sections: sign-in methods, passkeys, two-factor, trusted devices', async () => {
    await renderPanel();
    expect(screen.getByTestId('sign-in-methods')).toBeInTheDocument();
    expect(screen.getByTestId('passkeys-section')).toBeInTheDocument();
    expect(screen.getByTestId('two-factor-section')).toBeInTheDocument();
    expect(screen.getByTestId('trusted-devices')).toBeInTheDocument();
    expect(screen.getByTestId('mfa-status')).toHaveTextContent(copy(P.twofaOff));
    expect(screen.getByTestId('mfa-switch')).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByTestId('add-passkey')).toBeInTheDocument();
    // Sessions live in their own panel.
    expect(screen.queryByTestId('session-row')).not.toBeInTheDocument();
  });

  // ── Sign-in methods ─────────────────────────────────────────────────────

  it('shows the email code as always on, for the signed-in address', async () => {
    await renderPanel();
    const methods = screen.getByTestId('sign-in-methods');
    expect(
      within(methods).getByText(copy(P.emailCodeSub, { email: 'you@acme.test' })),
    ).toBeInTheDocument();
    expect(within(methods).getByText(copy(P.alwaysOn))).toBeInTheDocument();
  });

  it('starts the Google link after a step-up check, and leaves for the provider', async () => {
    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({
      ...window.location,
      assign,
    });
    const user = userEvent.setup();
    await renderPanel();
    expect(screen.getByText(copy(P.notLinked))).toBeInTheDocument();
    await user.click(screen.getByTestId('google-link'));
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://accounts.example.test/o/oauth2'),
    );
    expect(startProviderLinkMock).toHaveBeenCalledWith('google');
    vi.restoreAllMocks();
  });

  it('unlinks Google after a confirm, and says so', async () => {
    useSignInMethodsMock.mockReturnValue(querySuccess([GOOGLE_METHOD]));
    const user = userEvent.setup();
    await renderPanel();
    expect(screen.getByTestId('google-unlink')).toHaveAccessibleName(
      copy(P.unlinkAria, { provider: copy(P.google) }),
    );
    await user.click(screen.getByTestId('google-unlink'));
    await user.click(screen.getByTestId('google-unlink-confirm-confirm'));
    await waitFor(() =>
      expect(removeMethodMutateAsync).toHaveBeenCalledWith('am_google'),
    );
    expect(notifyMock.success).toHaveBeenCalledWith(
      copy(P.unlinked, { provider: copy(P.google) }),
    );
  });

  // ── Two-factor (D9) ─────────────────────────────────────────────────────

  it('runs the enrollment flow: switch → QR + key → code → recovery codes', async () => {
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('mfa-switch'));
    expect(beginMutateAsync).toHaveBeenCalledTimes(1);

    const dialog = await screen.findByTestId('mfa-setup-dialog');
    expect(within(dialog).getByTestId('mfa-secret')).toHaveTextContent(
      'JBSWY3DPEHPK3PXP',
    );
    expect(within(dialog).getByTestId('mfa-qr')).toBeInTheDocument();
    // Six digits first: Turn on waits for them.
    expect(screen.getByTestId('mfa-setup-dialog-confirm')).toBeDisabled();

    await user.type(screen.getByTestId('mfa-code'), '123456');
    await waitFor(() => expect(confirmMutateAsync).toHaveBeenCalledWith('123456'));

    const codes = await screen.findByTestId('mfa-recovery-dialog');
    expect(within(codes).getByText(copy(P.codesTitle))).toBeInTheDocument();
    expect(within(codes).getByTestId('mfa-recovery-codes')).toBeInTheDocument();
    // "I've saved them" waits for the acknowledgment.
    expect(screen.getByTestId('mfa-done')).toBeDisabled();
    await user.click(screen.getByTestId('recovery-codes-panel-ack'));
    await user.click(screen.getByTestId('mfa-done'));
    await waitFor(() =>
      expect(screen.queryByTestId('mfa-recovery-dialog')).not.toBeInTheDocument(),
    );
  });

  /** A refused enrol confirm as magnozy-be answers it (#5): 400 with its reason, never 401. */
  const codeRefused = (reason: string) =>
    new HttpError('Bad request', 400, '/api/v1/auth/me/mfa/enroll/confirm', 'POST', {
      error: { code: 'VALIDATION_ERROR', reason },
    });

  /** Switch → set-up dialog → six digits typed (the box submits itself). */
  async function typeSetupCode(user: ReturnType<typeof userEvent.setup>) {
    await renderPanel();
    await user.click(screen.getByTestId('mfa-switch'));
    await screen.findByTestId('mfa-setup-dialog');
    await user.type(screen.getByTestId('mfa-code'), '000000');
  }

  // Each staged secret takes ONE try — a wrong code spends it, and `mfa_enroll_expired`
  // says it is spent or past its 10 minutes. Retyping cannot work after either, so the
  // dialog goes back to its start at once: box cleared, its own line, a new secret and QR.
  it.each([
    ['a wrong code', 'mfa_code_wrong', S.mfa.errors.invalidCode],
    ['an expired set-up', 'mfa_enroll_expired', S.mfa.errors.setupExpired],
  ])(
    'after %s: says why, shows a new QR at once, then turns on with the new secret',
    async (_case, reason, line) => {
      confirmMutateAsync.mockRejectedValueOnce(codeRefused(reason));
      beginMutateAsync
        .mockResolvedValueOnce({ secret: 'OLDSECRET', otpauthUri: 'otpauth://totp/old' })
        .mockResolvedValueOnce({ secret: 'NEWSECRET', otpauthUri: 'otpauth://totp/new' });
      const user = userEvent.setup();
      await typeSetupCode(user);

      const dialog = screen.getByTestId('mfa-setup-dialog');
      await waitFor(() =>
        expect(within(dialog).getByTestId('mfa-secret')).toHaveTextContent('NEWSECRET'),
      );
      expect(beginMutateAsync).toHaveBeenCalledTimes(2);
      expect(within(dialog).getByRole('alert')).toHaveTextContent(copy(line));
      // Said once, in place: no toast on top, the box empty, the old code never sent again.
      expect(notifyMock.error).not.toHaveBeenCalled();
      expect(screen.getByTestId('mfa-code')).toHaveValue('');
      expect(confirmMutateAsync).toHaveBeenCalledTimes(1);

      await user.type(screen.getByTestId('mfa-code'), '123456');
      await waitFor(() => expect(confirmMutateAsync).toHaveBeenLastCalledWith('123456'));
      expect(confirmMutateAsync).toHaveBeenCalledTimes(2);
      expect(await screen.findByTestId('mfa-recovery-dialog')).toBeInTheDocument();
    },
  );

  // The restart's line promises a new QR — so it shows only once one is there. A restart
  // that fails (offline, a 5xx) keeps the spent QR, and says the set-up could not start.
  it('says "could not start setup", not "scan the new QR", when the restart fails', async () => {
    confirmMutateAsync.mockRejectedValueOnce(codeRefused('mfa_code_wrong'));
    beginMutateAsync
      .mockResolvedValueOnce({ secret: 'OLDSECRET', otpauthUri: 'otpauth://totp/old' })
      .mockRejectedValueOnce(
        new HttpError('Unavailable', 503, '/api/v1/auth/me/mfa/enroll', 'POST'),
      );
    const user = userEvent.setup();
    await typeSetupCode(user);

    const dialog = screen.getByTestId('mfa-setup-dialog');
    await waitFor(() => expect(beginMutateAsync).toHaveBeenCalledTimes(2));
    const alert = await within(dialog).findByRole('alert');
    await waitFor(() => expect(alert).toHaveTextContent(copy(S.mfa.errors.setupFailed)));
    expect(alert).not.toHaveTextContent(copy(S.mfa.errors.invalidCode));
    expect(within(dialog).getByTestId('mfa-secret')).toHaveTextContent('OLDSECRET');
    // Said once, under the box — no toast on top.
    expect(notifyMock.error).not.toHaveBeenCalled();
  });

  it('shows the restart line once a step-up the restart needed brings the new QR', async () => {
    confirmMutateAsync.mockRejectedValueOnce(codeRefused('mfa_code_wrong'));
    beginMutateAsync
      .mockResolvedValueOnce({ secret: 'OLDSECRET', otpauthUri: 'otpauth://totp/old' })
      .mockRejectedValueOnce(stepUpError('/api/v1/auth/me/mfa/enroll', 'POST'))
      .mockResolvedValueOnce({ secret: 'NEWSECRET', otpauthUri: 'otpauth://totp/new' });
    const user = userEvent.setup();
    await typeSetupCode(user);

    const dialog = screen.getByTestId('mfa-setup-dialog');
    // Waiting on the step-up: still the spent QR, so no "scan the new QR" yet — and no
    // "could not start setup" either, since the set-up has not failed.
    const prompt = await screen.findByTestId('stub-step-up');
    expect(within(dialog).getByTestId('mfa-secret')).toHaveTextContent('OLDSECRET');
    expect(within(dialog).queryByRole('alert')).toBeNull();

    // The set-up dialog's overlay blocks pointer events on the page; click the stub directly.
    fireEvent.click(prompt);
    await waitFor(() =>
      expect(within(dialog).getByTestId('mfa-secret')).toHaveTextContent('NEWSECRET'),
    );
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      copy(S.mfa.errors.invalidCode),
    );
  });

  // The reason is the server's: a name a plain object inherits is no restart reason.
  it.each(['constructor', '__proto__', 'toString'])(
    'reads reason %s like any other refusal — no restart',
    async (reason) => {
      const refused = codeRefused(reason);
      confirmMutateAsync.mockRejectedValueOnce(refused);
      const user = userEvent.setup();
      await typeSetupCode(user);
      const alert = await within(screen.getByTestId('mfa-setup-dialog')).findByRole(
        'alert',
      );
      expect(alert).toHaveTextContent(mapApiError(refused));
      expect(alert).not.toHaveTextContent(copy(S.mfa.errors.invalidCode));
      expect(beginMutateAsync).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('mfa-code')).toHaveValue('000000');
    },
  );

  it('never calls a server failure a wrong code', async () => {
    confirmMutateAsync.mockRejectedValueOnce(
      new HttpError('Unavailable', 503, '/api/v1/auth/me/mfa/enroll/confirm', 'POST'),
    );
    const user = userEvent.setup();
    await typeSetupCode(user);
    const alert = await within(screen.getByTestId('mfa-setup-dialog')).findByRole(
      'alert',
    );
    expect(alert).not.toHaveTextContent(copy(S.mfa.errors.invalidCode));
    expect(alert.textContent).not.toBe('');
    // Not a spent set-up: the same QR stays, nothing starts again.
    expect(beginMutateAsync).toHaveBeenCalledTimes(1);
  });

  it('cancels enrollment without confirming anything', async () => {
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('mfa-switch'));
    await screen.findByTestId('mfa-setup-dialog');
    await user.click(screen.getByTestId('mfa-setup-dialog-cancel'));
    await waitFor(() =>
      expect(screen.queryByTestId('mfa-setup-dialog')).not.toBeInTheDocument(),
    );
    expect(confirmMutateAsync).not.toHaveBeenCalled();
  });

  it('turns two-factor off after a confirm', async () => {
    useMfaStatusMock.mockReturnValue({ ...querySuccess(true), refetch: refetchMfa });
    const user = userEvent.setup();
    await renderPanel();
    expect(screen.getByTestId('mfa-status')).toHaveTextContent(copy(P.twofaOn));
    await user.click(screen.getByTestId('mfa-switch'));
    expect(disableMutateAsync).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('mfa-disable-confirm-confirm'));
    await waitFor(() => expect(disableMutateAsync).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(screen.queryByTestId('mfa-disable-confirm')).not.toBeInTheDocument(),
    );
  });

  it("leaves a failed turn-off to the hook's one toast and keeps the confirm open", async () => {
    useMfaStatusMock.mockReturnValue({ ...querySuccess(true), refetch: refetchMfa });
    disableMutateAsync.mockRejectedValueOnce(
      new HttpError('Bad request', 400, '/api/v1/auth/me/mfa/am_1', 'DELETE'),
    );
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('mfa-switch'));
    await user.click(screen.getByTestId('mfa-disable-confirm-confirm'));
    await waitFor(() => expect(disableMutateAsync).toHaveBeenCalledTimes(1));
    // `useDisableMfa` toasts the refusal itself; the panel adding its own said it twice.
    expect(notifyMock.error).not.toHaveBeenCalled();
    expect(screen.getByTestId('mfa-disable-confirm')).toBeInTheDocument();
  });

  it('regenerates recovery codes and shows the new set', async () => {
    useMfaStatusMock.mockReturnValue({ ...querySuccess(true), refetch: refetchMfa });
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('mfa-regenerate'));
    await user.click(screen.getByTestId('mfa-regenerate-confirm-confirm'));
    const codes = await screen.findByTestId('mfa-recovery-dialog');
    expect(within(codes).getByText(copy(P.newCodesTitle))).toBeInTheDocument();
    expect(regenerateMutateAsync).toHaveBeenCalledTimes(1);
  });

  it('offers Regenerate only while two-factor is on', async () => {
    await renderPanel();
    expect(screen.queryByTestId('mfa-regenerate')).not.toBeInTheDocument();
  });

  // ── Passkeys ────────────────────────────────────────────────────────────

  it('adds a passkey with no name, letting the server use the device type', async () => {
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('add-passkey'));
    await waitFor(() => expect(registerMutateAsync).toHaveBeenCalledTimes(1));
    expect(registerMutateAsync).toHaveBeenCalledWith(undefined);
  });

  it('adds a passkey under the optional name, trimmed, then clears the field', async () => {
    const user = userEvent.setup();
    await renderPanel();
    await user.type(screen.getByTestId('passkey-name'), '  Work laptop  ');
    await user.click(screen.getByTestId('add-passkey'));
    await waitFor(() => expect(registerMutateAsync).toHaveBeenCalledWith('Work laptop'));
    await waitFor(() => expect(screen.getByTestId('passkey-name')).toHaveValue(''));
  });

  it('leaves Add passkey usable after a dismissed device prompt (AUTH-03)', async () => {
    const user = userEvent.setup();
    registerMutateAsync.mockRejectedValueOnce(new Error('AUTH_PASSKEY_CANCELLED'));
    await renderPanel();
    await user.click(screen.getByTestId('add-passkey'));
    await waitFor(() => expect(registerMutateAsync).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId('add-passkey')).toBeEnabled());

    await user.click(screen.getByTestId('add-passkey'));
    await waitFor(() => expect(registerMutateAsync).toHaveBeenCalledTimes(2));
  });

  it('labels an unnamed row by what the server stores — sync type and the day it was added', async () => {
    await renderPanel();
    expect(screen.getByTestId('passkey-label')).toHaveTextContent(
      copy(S.passkeys.synced),
    );
    expect(screen.getByTestId('passkey-row')).toHaveTextContent(/Added .*2026/);
    expect(screen.getByTestId('passkey-remove')).toHaveAccessibleName(
      copy(S.passkeys.removeAria, { name: copy(S.passkeys.synced) }),
    );
  });

  it('labels a named row by its name', async () => {
    usePasskeysMock.mockReturnValue({
      ...querySuccess([{ ...PASSKEY, name: 'Work laptop' }]),
      refetch: refetchPasskeys,
    });
    await renderPanel();
    expect(screen.getByTestId('passkey-label')).toHaveTextContent('Work laptop');
  });

  it('removes a passkey after a confirm that names it (FE-32)', async () => {
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('passkey-remove'));
    expect(
      screen.getByText(copy(P.passkeyRemoveBody, { name: copy(S.passkeys.synced) })),
    ).toBeInTheDocument();
    expect(removePasskeyMutate).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('passkey-remove-confirm-confirm'));
    await waitFor(() => expect(removePasskeyMutate).toHaveBeenCalledWith('pk_1'));
  });

  // Removing a credential is a strong step-up action: no bootstrap email code.
  it('steps up before removing a passkey, without the email code, then retries', async () => {
    removePasskeyMutate
      .mockRejectedValueOnce(stepUpError('/api/v1/auth/me/passkeys/pk_1'))
      .mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('passkey-remove'));
    await user.click(screen.getByTestId('passkey-remove-confirm-confirm'));

    const prompt = await screen.findByTestId('stub-step-up');
    expect(prompt).toHaveAttribute('data-allow-email', 'false');
    // The confirm stays open (busy) under the prompt, so its overlay blocks pointer
    // events on the page; the stub is clicked directly.
    fireEvent.click(prompt);
    await waitFor(() => expect(removePasskeyMutate).toHaveBeenCalledTimes(2));
    expect(removePasskeyMutate).toHaveBeenLastCalledWith('pk_1');
  });

  it('holds the confirm busy while the removal is in flight', async () => {
    let release: (() => void) | undefined;
    removePasskeyMutate.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('passkey-remove'));
    await user.click(screen.getByTestId('passkey-remove-confirm-confirm'));

    const confirm = screen.getByTestId('passkey-remove-confirm-confirm');
    await waitFor(() => expect(confirm).toHaveAttribute('aria-busy', 'true'));
    expect(screen.getByTestId('passkey-remove-confirm-cancel')).toBeDisabled();

    await act(async () => release?.());
    await waitFor(() =>
      expect(screen.queryByTestId('passkey-remove-confirm')).not.toBeInTheDocument(),
    );
  });

  it('says so when there are no passkeys yet', async () => {
    usePasskeysMock.mockReturnValue({ ...querySuccess([]), refetch: refetchPasskeys });
    await renderPanel();
    expect(screen.getByTestId('passkeys-empty')).toHaveTextContent(
      copy(S.passkeys.empty),
    );
  });

  // ── Trusted devices ────────────────────────────────────────────────────

  it('lists trusted devices and revokes one', async () => {
    useTrustedDevicesMock.mockReturnValue(querySuccess([DEVICE]));
    const user = userEvent.setup();
    await renderPanel();
    const row = screen.getByTestId('trusted-device-row');
    expect(row).toHaveTextContent('Chrome · macOS');
    expect(row).toHaveTextContent(/Trusted until .*2026/);
    await user.click(within(row).getByTestId('trusted-device-revoke'));
    await waitFor(() => expect(revokeDeviceMutateAsync).toHaveBeenCalledWith('td_1'));
    expect(notifyMock.success).toHaveBeenCalledWith(
      copy(P.revoked, { name: 'Chrome · macOS' }),
    );
  });

  it('revokes every trusted device after a confirm', async () => {
    useTrustedDevicesMock.mockReturnValue(
      querySuccess([DEVICE, { ...DEVICE, id: 'td_2', isCurrent: true }]),
    );
    const user = userEvent.setup();
    await renderPanel();
    await user.click(screen.getByTestId('trusted-revoke-all'));
    await user.click(screen.getByTestId('trusted-revoke-all-confirm-confirm'));
    await waitFor(() => expect(revokeAllMutateAsync).toHaveBeenCalledOnce());
    expect(notifyMock.success).toHaveBeenCalledWith(copy(P.revokeAllDone));
  });

  it('says there are no trusted devices, with no Revoke all', async () => {
    await renderPanel();
    expect(screen.getByTestId('trusted-devices-empty')).toBeInTheDocument();
    expect(screen.queryByTestId('trusted-revoke-all')).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    useSignInMethodsMock.mockReturnValue(querySuccess([GOOGLE_METHOD]));
    useTrustedDevicesMock.mockReturnValue(querySuccess([DEVICE]));
    const { container } = await renderPanel();
    expect(await axe(container)).toHaveNoViolations();
  });

  // ── SET-3: a security state is never asserted before it is known ───────────

  it('shows a skeleton, never "Off", while the 2FA status is loading', async () => {
    // Regression: `data ?? false` rendered the Off state and a set-up control on
    // first paint, then flipped to On a moment later.
    useMfaStatusMock.mockReturnValue(queryPending());
    usePasskeysMock.mockReturnValue(queryPending());
    await renderPanel();

    expect(screen.getByTestId('mfa-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('mfa-status')).not.toBeInTheDocument();
    expect(screen.queryByTestId('mfa-switch')).not.toBeInTheDocument();
    expect(screen.queryByTestId('mfa-regenerate')).not.toBeInTheDocument();
    expect(screen.getByTestId('passkeys-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('passkeys-empty')).not.toBeInTheDocument();
  });

  it('reports a failed 2FA read as an error with a retry, not as "off"', async () => {
    const user = userEvent.setup();
    useMfaStatusMock.mockReturnValue(queryFailed(refetchMfa));
    await renderPanel();

    expect(screen.getByTestId('mfa-error')).toBeInTheDocument();
    // Never claim a security posture the app could not read.
    expect(screen.queryByTestId('mfa-status')).not.toBeInTheDocument();
    expect(screen.queryByTestId('mfa-switch')).not.toBeInTheDocument();

    await user.click(within(screen.getByTestId('mfa-error')).getByTestId('retry-button'));
    expect(refetchMfa).toHaveBeenCalledTimes(1);
  });

  it('reports a failed passkeys read instead of an empty list', async () => {
    // "You have no passkeys" is a claim; a failed read is not evidence for it.
    usePasskeysMock.mockReturnValue(queryFailed(refetchPasskeys));
    await renderPanel();

    expect(screen.getByTestId('passkeys-error')).toBeInTheDocument();
    expect(screen.queryByTestId('passkeys-empty')).not.toBeInTheDocument();
    expect(screen.queryByTestId('passkey-row')).not.toBeInTheDocument();
  });

  it('contains a crash in the passkeys card to that card', async () => {
    // Independent credential features share this panel: a throw in one must
    // leave the others usable.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    passkeysCardCrashes.value = true;
    await renderPanel();

    expect(await screen.findByTestId('passkeys-card-error')).toBeInTheDocument();
    // Two-factor management is untouched.
    expect(screen.getByTestId('two-factor-section')).toBeInTheDocument();
    expect(screen.queryByTestId('mfa-card-error')).not.toBeInTheDocument();
    passkeysCardCrashes.value = false;
    consoleError.mockRestore();
  });
});
