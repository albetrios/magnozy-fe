import { describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { post: postMock } }));

import {
  isStepUpRequiredError,
  stepUpFactorRequiredBy,
  stepUpWithEmailCode,
  stepUpWithTotp,
} from './step-up-api.ts';

describe('step-up-api', () => {
  it('steps up with the emailed code via POST /auth/step-up', async () => {
    postMock.mockResolvedValue({ data: null });
    await stepUpWithEmailCode('A1B2C3');
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/step-up'),
      {
        code: 'A1B2C3',
      },
      { skip401: true },
    );
  });

  it('steps up with TOTP via POST /auth/me/mfa/verify', async () => {
    postMock.mockResolvedValue({ data: null });
    await stepUpWithTotp('123456');
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me/mfa/verify'),
      {
        code: '123456',
      },
      { skip401: true },
    );
  });
});

describe('isStepUpRequiredError', () => {
  const stepUpBody = {
    error: { code: 'forbidden', detail: 'Recent step-up authentication is required' },
  };

  it('matches a 403 whose detail names step-up', () => {
    const error = new HttpError('Forbidden', 403, '/x', 'POST', stepUpBody);
    expect(isStepUpRequiredError(error)).toBe(true);
  });

  it('matches the strong step-up 403, which carries no reason (API key creation)', () => {
    const english = new HttpError('Forbidden', 403, '/x', 'POST', {
      error: {
        code: 'forbidden',
        detail:
          'This action needs a recent confirmation: a passkey, your 2FA code, or an email code when two-factor sign-in is off.',
      },
    });
    const spanish = new HttpError('Forbidden', 403, '/x', 'POST', {
      error: {
        code: 'forbidden',
        detail: 'Esta acción necesita una confirmación reciente: una llave de acceso.',
      },
    });
    expect(isStepUpRequiredError(english)).toBe(true);
    expect(isStepUpRequiredError(spanish)).toBe(true);
  });

  it('matches a 403 by its recent_step_up_required reason, whatever the wording', () => {
    const error = new HttpError('Forbidden', 403, '/x', 'POST', {
      error: { code: 'forbidden', reason: 'recent_step_up_required', detail: '…' },
    });
    expect(isStepUpRequiredError(error)).toBe(true);
  });

  it('rejects other 403s, other statuses, and non-HTTP errors', () => {
    expect(
      isStepUpRequiredError(
        new HttpError('Forbidden', 403, '/x', 'POST', {
          error: { detail: 'You cannot do that' },
        }),
      ),
    ).toBe(false);
    expect(
      isStepUpRequiredError(new HttpError('Nope', 401, '/x', 'POST', stepUpBody)),
    ).toBe(false);
    expect(isStepUpRequiredError(new Error('boom'))).toBe(false);
  });
});

describe('the strong step-up reasons (contract C1, Round 2 #27)', () => {
  const refusal = (reason: string, status = 403) =>
    new HttpError('Forbidden', status, '/x', 'DELETE', {
      error: {
        code: 'forbidden',
        reason,
        detail:
          'This action needs a fresh confirmation: a passkey, your 2FA code, or an email code if you have no 2FA app or added it less than 3 days ago.',
      },
    });

  it('reads both strong reasons as a step-up refusal', () => {
    expect(isStepUpRequiredError(refusal('strong_step_up_required'))).toBe(true);
    expect(isStepUpRequiredError(refusal('email_code_step_up_required'))).toBe(true);
    expect(isStepUpRequiredError(refusal('strong_step_up_required', 409))).toBe(false);
  });

  it('names the emailed code only for email_code_step_up_required', () => {
    expect(stepUpFactorRequiredBy(refusal('email_code_step_up_required'))).toBe('email');
    expect(stepUpFactorRequiredBy(refusal('strong_step_up_required'))).toBeUndefined();
    expect(stepUpFactorRequiredBy(refusal('recent_step_up_required'))).toBeUndefined();
    expect(stepUpFactorRequiredBy(new Error('boom'))).toBeUndefined();
    // Only a 403 asks for a step-up at all.
    expect(
      stepUpFactorRequiredBy(refusal('email_code_step_up_required', 409)),
    ).toBeUndefined();
  });

  it('an unknown reason still falls back to the wording', () => {
    expect(isStepUpRequiredError(refusal('a_reason_this_build_does_not_know'))).toBe(
      true,
    );
    expect(
      isStepUpRequiredError(
        new HttpError('Forbidden', 403, '/x', 'POST', {
          error: { reason: 'missing_permission', detail: 'You cannot do that' },
        }),
      ),
    ).toBe(false);
  });
});
