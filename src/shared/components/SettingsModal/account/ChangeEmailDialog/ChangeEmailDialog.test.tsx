import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/http/queryClient.ts';
import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import type * as StepUpModule from '@/shared/components/StepUpDialog/index.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import type * as MapFrontendError from '@/shared/errors/map-frontend-error.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';
import { axeForDialog } from '@/tests/utils/axe-for-dialog.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type * as ChangeEmailApiModule from './change-email-api.ts';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const K = SETTINGS_KEYS.panels.account.changeEmail;

const { requestMock, confirmMock, cancelMock, notifySuccessMock } = vi.hoisted(() => ({
  requestMock: vi.fn(),
  confirmMock: vi.fn(),
  cancelMock: vi.fn(),
  notifySuccessMock: vi.fn(),
}));

vi.mock('./change-email-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof ChangeEmailApiModule>()),
  requestEmailChange: requestMock,
  confirmEmailChange: confirmMock,
  cancelEmailChange: cancelMock,
}));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: notifySuccessMock, error: vi.fn(), info: vi.fn() },
}));
vi.mock('@/shared/errors/map-frontend-error.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof MapFrontendError>()),
  mapFrontendError: () => 'That did not work.',
}));
// The re-auth card has its own suite: a stub that verifies on one click.
vi.mock('@/shared/components/StepUpDialog/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof StepUpModule>()),
  StepUpDialog: ({ open, onVerified }: { open: boolean; onVerified: () => void }) =>
    open ? (
      <button type="button" data-testid="stub-step-up-verify" onClick={onVerified}>
        verify
      </button>
    ) : null,
}));

import { ChangeEmailDialog } from './ChangeEmailDialog.tsx';

const onOpenChange = vi.fn();

async function renderDialog() {
  renderWithProviders(<ChangeEmailDialog open onOpenChange={onOpenChange} />);
  await userEvent.setup().click(await screen.findByTestId('stub-step-up-verify'));
  return screen.findByTestId('change-email');
}

async function reachCodeStep(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByTestId('change-email-input'), 'New@Example.test');
  await user.click(screen.getByTestId('change-email-confirm'));
  await screen.findByText(copy(K.codeTitle));
}

beforeEach(() => {
  vi.resetAllMocks();
  requestMock.mockResolvedValue(undefined);
  confirmMock.mockResolvedValue(undefined);
  cancelMock.mockResolvedValue(undefined);
});

describe('ChangeEmailDialog', () => {
  it('asks "Confirm it\'s you" before the new-address card', async () => {
    renderWithProviders(<ChangeEmailDialog open onOpenChange={onOpenChange} />);
    expect(await screen.findByTestId('stub-step-up-verify')).toBeInTheDocument();
    expect(screen.queryByTestId('change-email')).not.toBeInTheDocument();
  });

  it('asks for the new address and keeps Send off until it is valid', async () => {
    const user = userEvent.setup();
    const dialog = await renderDialog();
    expect(screen.getByRole('alertdialog', { name: copy(K.title) })).toBe(dialog);
    const send = screen.getByTestId('change-email-confirm');
    expect(send).toBeDisabled();
    await user.type(screen.getByLabelText(copy(K.label)), 'not-an-email');
    expect(send).toBeDisabled();
    await user.clear(screen.getByLabelText(copy(K.label)));
    await user.type(screen.getByLabelText(copy(K.label)), 'new@example.test');
    expect(send).toBeEnabled();
  });

  it('has no accessibility violations', async () => {
    const dialog = await renderDialog();
    expect(await axeForDialog(dialog)).toHaveNoViolations();
  });

  it('sends the code to the normalised address and moves to the code step', async () => {
    const user = userEvent.setup();
    await renderDialog();
    await reachCodeStep(user);
    expect(requestMock).toHaveBeenCalledWith('new@example.test');
    expect(
      screen.getByText(copy(K.codeBody, { email: 'new@example.test' })),
    ).toBeInTheDocument();
    expect(screen.getByTestId('change-email-confirm')).toBeDisabled();
  });

  it('shows the error when the request fails', async () => {
    requestMock.mockRejectedValue(new Error('taken'));
    const user = userEvent.setup();
    await renderDialog();
    await user.type(screen.getByTestId('change-email-input'), 'new@example.test');
    await user.click(screen.getByTestId('change-email-confirm'));
    expect(await screen.findByRole('alert')).toHaveTextContent('That did not work.');
    expect(screen.getByTestId('change-email-input')).toBeInTheDocument();
  });

  it('confirms the code, refreshes me/context and closes', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    const user = userEvent.setup();
    await renderDialog();
    await reachCodeStep(user);
    await user.type(screen.getByTestId('change-email-code'), '123456');
    await user.click(screen.getByTestId('change-email-confirm'));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(confirmMock).toHaveBeenCalledWith('123456');
    expect(notifySuccessMock).toHaveBeenCalledWith(copy(K.changed));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: meContextQueryKey });
    invalidate.mockRestore();
  });

  /** A refused confirm as magnozy-be answers it (#5): 400 with its reason, never 401. */
  const codeRefused = (reason: string) =>
    new HttpError('Bad request', 400, '/api/v1/auth/me/email-change/confirm', 'POST', {
      error: { code: 'VALIDATION_ERROR', reason, tries_left: 4 },
    });

  it.each(['code_wrong', 'code_expired', 'code_used_up'])(
    'says a refused code (400 %s) under the box and keeps the code step open',
    async (reason) => {
      confirmMock.mockRejectedValueOnce(codeRefused(reason));
      const user = userEvent.setup();
      await renderDialog();
      await reachCodeStep(user);
      await user.type(screen.getByTestId('change-email-code'), '000000');
      await user.click(screen.getByTestId('change-email-confirm'));
      // The shared reason mapping's line (stubbed here; its own suite pins the words).
      expect(await screen.findByRole('alert')).toHaveTextContent('That did not work.');
      // One request — never sent again on its own — and the card stays open.
      expect(confirmMock).toHaveBeenCalledOnce();
      expect(screen.getByTestId('change-email-code')).toBeInTheDocument();
      expect(onOpenChange).not.toHaveBeenCalledWith(false);
      expect(cancelMock).not.toHaveBeenCalled();
    },
  );

  it('cancels the pending change when closed on the code step', async () => {
    const user = userEvent.setup();
    await renderDialog();
    await reachCodeStep(user);
    await user.click(screen.getByTestId('change-email-cancel'));
    expect(cancelMock).toHaveBeenCalledOnce();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
