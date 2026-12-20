import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as StepUpApi from '@/shared/api/step-up-api.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

const { isStepUpRequiredError, notifyErrorMock } = vi.hoisted(() => ({
  isStepUpRequiredError: vi.fn(),
  notifyErrorMock: vi.fn(),
}));
vi.mock('@/shared/api/step-up-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof StepUpApi>()),
  isStepUpRequiredError,
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: { error: notifyErrorMock } }));

/** The loop's line (`settings:security.stepUp.refusedAgain`, English). */
const REFUSED_AGAIN =
  'This action needs a fresh confirmation: a passkey, your 2FA code, or an email code if you have no 2FA app or added it less than 3 days ago.';
// The dialog has its own suite — stub it to a button that verifies the factor it was asked
// for (the authenticator code when none was named).
vi.mock('./StepUpDialog.tsx', () => ({
  StepUpDialog: ({
    onVerified,
    requiredFactor,
  }: {
    onVerified: (factor: 'totp' | 'email') => void;
    requiredFactor?: 'email';
  }) => (
    <button
      type="button"
      data-testid="stub-step-up"
      data-required-factor={requiredFactor ?? 'any'}
      onClick={() => onVerified(requiredFactor ?? 'totp')}
    >
      verify
    </button>
  ),
}));

const actualStepUpApi = await vi.importActual<typeof StepUpApi>(
  '@/shared/api/step-up-api.ts',
);

/** magnozy-be's strong step-up 403 with its C1 reason. */
const strongRefusal = (reason: string) =>
  new HttpError('Forbidden', 403, '/auth/me/sessions/ses_1', 'DELETE', {
    error: {
      code: 'forbidden',
      reason,
      detail: 'This action needs a fresh confirmation.',
    },
  });

import { stepUpFactorRequiredBy, useStepUpGuard } from './useStepUpGuard.tsx';

function Harness({
  action,
  onError,
}: {
  action: () => Promise<unknown>;
  onError?: (error: unknown) => void;
}) {
  const { guard, stepUpDialog } = useStepUpGuard();
  return (
    <div>
      <button type="button" data-testid="run" onClick={() => guard(action, { onError })}>
        run
      </button>
      {stepUpDialog}
    </div>
  );
}

beforeEach(() => vi.resetAllMocks());

describe('useStepUpGuard', () => {
  it('opens the dialog on a step-up 403 and re-runs the action after verification', async () => {
    isStepUpRequiredError.mockReturnValue(true);
    const action = vi
      .fn()
      .mockRejectedValueOnce(new Error('step-up required'))
      .mockResolvedValueOnce('ok');
    const user = userEvent.setup();
    render(<Harness action={action} />);

    await user.click(screen.getByTestId('run'));
    const stub = await screen.findByTestId('stub-step-up');

    await user.click(stub);
    await waitFor(() => expect(action).toHaveBeenCalledTimes(2));
    // The retry succeeded — no dialog remains.
    expect(screen.queryByTestId('stub-step-up')).not.toBeInTheDocument();
  });

  it('routes non-step-up errors to onError without opening the dialog', async () => {
    isStepUpRequiredError.mockReturnValue(false);
    const failure = new Error('boom');
    const action = vi.fn().mockRejectedValue(failure);
    const onError = vi.fn();
    const user = userEvent.setup();
    render(<Harness action={action} onError={onError} />);

    await user.click(screen.getByTestId('run'));

    await waitFor(() => expect(onError).toHaveBeenCalledWith(failure));
    expect(screen.queryByTestId('stub-step-up')).not.toBeInTheDocument();
  });

  // ── SET-8: the guard's promise is what a dialog holds its busy state on ────

  it('resolves only once the action settles', async () => {
    // Regression: `guard` returned void, so ConfirmDialog's `await onConfirm()`
    // resolved instantly — the dialog vanished the moment you clicked Disable,
    // and the step-up prompt arrived seconds later with nothing to attach it to.
    let release!: (value: unknown) => void;
    const action = vi.fn(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );
    const settled = vi.fn();

    function Await() {
      const { guard } = useStepUpGuard();
      return (
        <button
          type="button"
          data-testid="run"
          onClick={() => void guard(action).then(settled)}
        >
          run
        </button>
      );
    }
    const user = userEvent.setup();
    render(<Await />);
    await user.click(screen.getByTestId('run'));

    await waitFor(() => expect(action).toHaveBeenCalled());
    expect(settled).not.toHaveBeenCalled(); // still in flight — dialog stays busy

    release(undefined);
    await waitFor(() => expect(settled).toHaveBeenCalledTimes(1));
  });

  it('reports isGuarding while the action is in flight', async () => {
    let release!: (value: unknown) => void;
    const action = () =>
      new Promise((resolve) => {
        release = resolve;
      });

    function Flagged() {
      const { guard, isGuarding } = useStepUpGuard();
      return (
        <>
          <span data-testid="flag">{String(isGuarding)}</span>
          <button type="button" data-testid="run" onClick={() => void guard(action)}>
            run
          </button>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Flagged />);
    expect(screen.getByTestId('flag')).toHaveTextContent('false');

    await user.click(screen.getByTestId('run'));
    await waitFor(() => expect(screen.getByTestId('flag')).toHaveTextContent('true'));

    release(undefined);
    await waitFor(() => expect(screen.getByTestId('flag')).toHaveTextContent('false'));
  });

  it('drops a second guarded run fired before the first settles', async () => {
    // These are credential mutations — disable 2FA, revoke a passkey. One
    // gesture, one run, even inside the frame before the button disables.
    let release!: (value: unknown) => void;
    const action = vi.fn(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );

    function Twice() {
      const { guard } = useStepUpGuard();
      return (
        <button
          type="button"
          data-testid="run"
          onClick={() => {
            void guard(action);
            void guard(action);
          }}
        >
          run
        </button>
      );
    }
    const user = userEvent.setup();
    render(<Twice />);
    await user.click(screen.getByTestId('run'));

    await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    release(undefined);
  });

  describe('a 2FA app under 3 days old (Round 2 #27, contract C1)', () => {
    beforeEach(() => {
      isStepUpRequiredError.mockImplementation(actualStepUpApi.isStepUpRequiredError);
    });

    it("asks for the emailed code once the app's code is not enough, then re-runs", async () => {
      const action = vi
        .fn()
        .mockRejectedValueOnce(strongRefusal('strong_step_up_required'))
        .mockRejectedValueOnce(strongRefusal('email_code_step_up_required'))
        .mockResolvedValueOnce('ok');
      const onError = vi.fn();
      const user = userEvent.setup();
      render(<Harness action={action} onError={onError} />);

      await user.click(screen.getByTestId('run'));
      const first = await screen.findByTestId('stub-step-up');
      expect(first).toHaveAttribute('data-required-factor', 'any');
      await user.click(first);

      await waitFor(() =>
        expect(screen.getByTestId('stub-step-up')).toHaveAttribute(
          'data-required-factor',
          'email',
        ),
      );
      await user.click(screen.getByTestId('stub-step-up'));

      await waitFor(() => expect(action).toHaveBeenCalledTimes(3));
      expect(screen.queryByTestId('stub-step-up')).not.toBeInTheDocument();
      expect(onError).not.toHaveBeenCalled();
    });

    it('never opens the same box again: a re-run refused for the check just made says why', async () => {
      const refusal = strongRefusal('strong_step_up_required');
      const action = vi.fn().mockRejectedValue(refusal);
      const onError = vi.fn();
      const user = userEvent.setup();
      render(<Harness action={action} onError={onError} />);

      await user.click(screen.getByTestId('run'));
      await user.click(await screen.findByTestId('stub-step-up'));

      await waitFor(() =>
        expect(notifyErrorMock).toHaveBeenCalledWith(REFUSED_AGAIN, {
          id: 'step-up-refused-again',
        }),
      );
      // The caller's error path has no words for it: the guard says it, once.
      expect(onError).not.toHaveBeenCalled();
      expect(action).toHaveBeenCalledTimes(2);
      expect(screen.queryByTestId('stub-step-up')).not.toBeInTheDocument();
    });

    it('says it the same way when the caller has no error path of its own', async () => {
      const refusal = strongRefusal('email_code_step_up_required');
      const action = vi.fn().mockRejectedValue(refusal);
      const user = userEvent.setup();
      render(<Harness action={action} />);

      await user.click(screen.getByTestId('run'));
      const stub = await screen.findByTestId('stub-step-up');
      expect(stub).toHaveAttribute('data-required-factor', 'email');
      await user.click(stub);

      await waitFor(() =>
        expect(notifyErrorMock).toHaveBeenCalledWith(REFUSED_AGAIN, {
          id: 'step-up-refused-again',
        }),
      );
      expect(screen.queryByTestId('stub-step-up')).not.toBeInTheDocument();
    });
  });
});

describe('stepUpFactorRequiredBy', () => {
  it('names the emailed code only for a 403 email_code_step_up_required', () => {
    expect(stepUpFactorRequiredBy(strongRefusal('email_code_step_up_required'))).toBe(
      'email',
    );
    expect(
      stepUpFactorRequiredBy(strongRefusal('strong_step_up_required')),
    ).toBeUndefined();
    expect(
      stepUpFactorRequiredBy(strongRefusal('recent_step_up_required')),
    ).toBeUndefined();
    expect(stepUpFactorRequiredBy(new Error('boom'))).toBeUndefined();
    // Only a 403 asks for a step-up at all.
    expect(
      stepUpFactorRequiredBy(
        new HttpError('Conflict', 409, '/x', 'DELETE', {
          error: { reason: 'email_code_step_up_required' },
        }),
      ),
    ).toBeUndefined();
  });
});
