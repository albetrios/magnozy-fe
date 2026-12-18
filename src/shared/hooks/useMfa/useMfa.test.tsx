import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

import {
  useBeginMfaEnrollment,
  useConfirmMfaEnrollment,
  useDisableMfa,
  useMfaStatus,
} from './useMfa.ts';

const { statusMock, beginMock, confirmMock, disableMock, notifyMock } = vi.hoisted(
  () => ({
    statusMock: vi.fn(),
    beginMock: vi.fn(),
    confirmMock: vi.fn(),
    disableMock: vi.fn(),
    notifyMock: { success: vi.fn(), error: vi.fn() },
  }),
);
vi.mock('@/shared/api/mfa-api.ts', () => ({
  getMfaStatus: statusMock,
  beginMfaEnrollment: beginMock,
  confirmMfaEnrollment: confirmMock,
  disableMfa: disableMock,
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: notifyMock }));

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string) => i18n.t(key, { ns: ERRORS_NS, lng: 'en' });

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.resetAllMocks();
  statusMock.mockResolvedValue(false);
  beginMock.mockResolvedValue({ secret: 'S', otpauthUri: 'otpauth://x' });
  confirmMock.mockResolvedValue({ recoveryCodes: ['a'] });
  disableMock.mockResolvedValue('disabled');
});

describe('useMfa', () => {
  it('loads status', async () => {
    const { result } = renderHook(() => useMfaStatus(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(false);
  });

  it('begins enrollment', async () => {
    const { result } = renderHook(() => useBeginMfaEnrollment(), { wrapper });
    result.current.mutate();
    await waitFor(() => expect(beginMock).toHaveBeenCalledTimes(1));
  });

  // Rule 1: "Set up" is a write — `disabled={begin.isPending}` only lands after
  // React re-renders, so two clicks in one frame used to mint TWO enrollment
  // secrets. The server keeps the last one, the dialog shows whichever resolved
  // first, and the code the user types then never verifies.
  it('mints one enrollment secret when fired twice before the first settles', async () => {
    // Deferred created up front so `release` exists before the mutation runs.
    let release!: (value: unknown) => void;
    const enrollment = { secret: 'S', otpauthUri: 'otpauth://x' };
    const inFlight = new Promise((resolve) => {
      release = resolve;
    });
    beginMock.mockImplementationOnce(() => inFlight);
    const { result } = renderHook(() => useBeginMfaEnrollment(), { wrapper });

    const first = result.current.mutateAsync();
    const second = result.current.mutateAsync();
    await waitFor(() => expect(beginMock).toHaveBeenCalledTimes(1));
    release(enrollment);
    const [a, b] = await Promise.all([first, second]);

    expect(beginMock).toHaveBeenCalledTimes(1);
    // The duplicate joins the in-flight request, so the caller still gets a
    // result — and it is the SAME enrollment, not a second one.
    expect(a).toEqual(b);
  });

  it('confirms enrollment with the code', async () => {
    const { result } = renderHook(() => useConfirmMfaEnrollment(), { wrapper });
    result.current.mutate('123456');
    await waitFor(() => expect(confirmMock).toHaveBeenCalledWith('123456'));
  });

  it('disables MFA', async () => {
    const { result } = renderHook(() => useDisableMfa(), { wrapper });
    result.current.mutate();
    await waitFor(() => expect(disableMock).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(notifyMock.success).toHaveBeenCalledWith(
        copy(ERRORS_KEYS.frontend.hooks.mfa.disableSuccess),
      ),
    );
  });

  // #5: a wrong code is magnozy-be's 400. The set-up dialog says it under the code box,
  // so the hook adds no toast, and the code is never sent again on its own.
  it('does not toast or retry a refused code', async () => {
    const wrongCode = new HttpError('Bad request', 400, '/mfa/enroll/confirm', 'POST', {
      error: { reason: 'mfa_code_wrong' },
    });
    confirmMock.mockRejectedValue(wrongCode);
    const { result } = renderHook(() => useConfirmMfaEnrollment(), { wrapper });

    await expect(result.current.mutateAsync('000000')).rejects.toBe(wrongCode);
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(confirmMock).toHaveBeenCalledTimes(1);
    expect(notifyMock.error).not.toHaveBeenCalled();
    expect(notifyMock.success).not.toHaveBeenCalled();
  });

  // #5: every method already gone (magnozy-be's 404) — say so and read the status again.
  it('says two-factor was already off and refreshes the status', async () => {
    disableMock.mockResolvedValue('alreadyOff');
    statusMock.mockResolvedValue(true);
    const { result } = renderHook(
      () => ({ status: useMfaStatus(), disable: useDisableMfa() }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.status.isSuccess).toBe(true));
    expect(statusMock).toHaveBeenCalledTimes(1);
    statusMock.mockResolvedValue(false);

    await result.current.disable.mutateAsync();

    expect(notifyMock.success).toHaveBeenCalledWith(
      copy(ERRORS_KEYS.frontend.hooks.mfa.alreadyOff),
    );
    expect(notifyMock.error).not.toHaveBeenCalled();
    await waitFor(() => expect(statusMock).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.status.data).toBe(false));
  });
});
