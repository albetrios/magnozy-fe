import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

const { getMock, postMock, deleteMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
  deleteMock: vi.fn(),
}));
vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: { get: getMock, post: postMock, delete: deleteMock },
}));

import {
  beginMfaEnrollment,
  confirmMfaEnrollment,
  disableMfa,
  getMfaStatus,
} from './mfa-api.ts';

beforeEach(() => {
  getMock.mockReset();
  postMock.mockReset();
  deleteMock.mockReset();
});

describe('mfa-api', () => {
  it('reads status', async () => {
    getMock.mockResolvedValue({ data: [{ method_type: 'MFA_TOTP' }] });
    await expect(getMfaStatus()).resolves.toBe(true);
  });

  it('begins enrollment and maps otpauth_uri', async () => {
    postMock.mockResolvedValue({ data: { secret: 'S', otpauth_uri: 'otpauth://x' } });
    const result = await beginMfaEnrollment();
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me/mfa/enroll'),
      { method_type: 'MFA_TOTP' },
    );
    expect(result).toEqual({ secret: 'S', otpauthUri: 'otpauth://x' });
  });

  it('confirms with a code body and maps recovery_codes', async () => {
    postMock.mockResolvedValue({ data: { recovery_codes: ['a', 'b'] } });
    const result = await confirmMfaEnrollment('123456');
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me/mfa/enroll/confirm'),
      {
        code: '123456',
      },
    );
    expect(result).toEqual({ recoveryCodes: ['a', 'b'] });
  });

  it('disables by listing enrolled methods and deleting each by id', async () => {
    // magnozy-be has no collection DELETE — each method is removed by id.
    getMock.mockResolvedValue({ data: [{ id: 'mfa_1' }, { id: 'mfa_2' }] });
    deleteMock.mockResolvedValue({ data: null });
    await expect(disableMfa()).resolves.toBe('disabled');
    expect(deleteMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me/mfa/mfa_1'),
    );
    expect(deleteMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me/mfa/mfa_2'),
    );
  });

  it('encodes a method id in the DELETE path', async () => {
    // An id is opaque: a `/` or `..` in it must never reach another path.
    getMock.mockResolvedValue({ data: [{ id: '../mfa/a/b' }] });
    deleteMock.mockResolvedValue({ data: null });
    await disableMfa();
    expect(deleteMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/me\/mfa\/\.\.%2Fmfa%2Fa%2Fb$/),
    );
  });

  // #5: magnozy-be answers 404 for a method that is gone (another tab or device removed
  // it since the list was read). The goal holds — it is off — so it is no failure.
  const gone = (id: string) =>
    new HttpError('Not found', 404, `/api/v1/auth/me/mfa/${id}`, 'DELETE', {
      error: { reason: 'not_found' },
    });

  it('says two-factor was already off when every method is gone (404)', async () => {
    getMock.mockResolvedValue({ data: [{ id: 'mfa_1' }] });
    deleteMock.mockRejectedValue(gone('mfa_1'));
    await expect(disableMfa()).resolves.toBe('alreadyOff');
    expect(deleteMock).toHaveBeenCalledTimes(1);
  });

  it('keeps removing past a gone method and reports what it removed', async () => {
    getMock.mockResolvedValue({ data: [{ id: 'mfa_1' }, { id: 'mfa_2' }] });
    deleteMock.mockRejectedValueOnce(gone('mfa_1')).mockResolvedValueOnce({ data: null });
    await expect(disableMfa()).resolves.toBe('disabled');
    expect(deleteMock).toHaveBeenCalledTimes(2);
  });

  it('says two-factor was already off when no method is listed', async () => {
    getMock.mockResolvedValue({ data: [] });
    await expect(disableMfa()).resolves.toBe('alreadyOff');
    expect(deleteMock).not.toHaveBeenCalled();
  });

  it('still fails on any other refusal', async () => {
    const refused = new HttpError(
      'Bad request',
      400,
      '/api/v1/auth/me/mfa/am_1',
      'DELETE',
    );
    getMock.mockResolvedValue({ data: [{ id: 'am_1' }] });
    deleteMock.mockRejectedValue(refused);
    await expect(disableMfa()).rejects.toBe(refused);
  });
});
