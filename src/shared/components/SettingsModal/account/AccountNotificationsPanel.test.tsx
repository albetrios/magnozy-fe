import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { renderWithQueryClient } from '@/tests/utils/renderWithProviders.tsx';

const { getEmailKindsMock, saveEmailRowMock, notifyMock } = vi.hoisted(() => ({
  getEmailKindsMock: vi.fn(),
  saveEmailRowMock: vi.fn(),
  notifyMock: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

// Only the two requests are stubbed; the row mapping and the optimistic cache are real.
vi.mock('./notifications/notification-kinds.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getEmailKinds: getEmailKindsMock,
  saveEmailRow: saveEmailRowMock,
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify: notifyMock }));
vi.mock('@/shared/hooks/useMeContext/index.ts', () => ({
  useMeContext: () => ({ data: undefined }),
}));

import { AccountNotificationsPanel } from './AccountNotificationsPanel.tsx';
import {
  applyRow,
  EMAIL_ROWS,
  type EmailKinds,
} from './notifications/notification-kinds.ts';

const K = SETTINGS_KEYS.panels.notifications;

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

/** Server truth: every kind on, billing locked on by magnozy-be. */
const KINDS: EmailKinds = {
  automation_problem: { enabled: true, locked: false },
  contact_details_left: { enabled: true, locked: false },
  team_change: { enabled: false, locked: false },
  billing: { enabled: true, locked: true },
  instagram_conversation_new_message: { enabled: true, locked: false },
  instagram_conversation_window_closing: { enabled: false, locked: false },
  broadcast_or_past_comments_done: { enabled: true, locked: false },
  weekly_summary: { enabled: true, locked: false },
};

const switchOf = (row: string) => screen.getByTestId(`notifications-switch-${row}`);

beforeEach(() => {
  vi.resetAllMocks();
  getEmailKindsMock.mockResolvedValue(KINDS);
  saveEmailRowMock.mockImplementation(async (row, enabled) =>
    applyRow(KINDS, row, enabled),
  );
});

describe('AccountNotificationsPanel', () => {
  it('draws one Email column and a row per kind, in the drop’s order', async () => {
    renderWithQueryClient(<AccountNotificationsPanel />);
    const matrix = await screen.findByTestId('notifications-matrix');
    expect(
      within(matrix).getByRole('columnheader', { name: copy(K.column) }),
    ).toBeInTheDocument();
    const rows = within(matrix).getAllByRole('rowheader');
    expect(rows.map((row) => row.querySelector('span')?.textContent)).toEqual(
      EMAIL_ROWS.map((row) => copy(K.rows[row])),
    );
    expect(screen.getByText(copy(K.saveNote))).toBeInTheDocument();
  });

  it('names each switch "{Kind} by Email" and sets it from server truth', async () => {
    renderWithQueryClient(<AccountNotificationsPanel />);
    await screen.findByTestId('notifications-matrix');
    expect(switchOf('team')).toHaveAccessibleName(
      copy(K.switchAria, { kind: copy(K.rows.team), channel: copy(K.column) }),
    );
    expect(switchOf('team')).toHaveAttribute('aria-checked', 'false');
    expect(switchOf('weekly')).toHaveAttribute('aria-checked', 'true');
    // A row of two kinds is on when either is on.
    expect(switchOf('inbox')).toHaveAttribute('aria-checked', 'true');
  });

  it('keeps billing email locked on, and says why', async () => {
    renderWithQueryClient(<AccountNotificationsPanel />);
    await screen.findByTestId('notifications-matrix');
    expect(switchOf('billing')).toBeDisabled();
    expect(switchOf('billing')).toHaveAttribute('aria-checked', 'true');
    expect(
      within(screen.getByTestId('notifications-row-billing')).getByText(
        copy(K.lockedSub),
      ),
    ).toBeInTheDocument();
  });

  it('saves a row as it is flipped, and keeps the server’s answer', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<AccountNotificationsPanel />);
    await screen.findByTestId('notifications-matrix');

    await user.click(switchOf('team'));
    // The switch moves at once.
    expect(switchOf('team')).toHaveAttribute('aria-checked', 'true');
    await waitFor(() => expect(saveEmailRowMock).toHaveBeenCalledWith('team', true));
    await waitFor(() => expect(switchOf('team')).toHaveAttribute('aria-checked', 'true'));
    expect(notifyMock.error).not.toHaveBeenCalled();
  });

  it('moves the switch back and says so when the save fails', async () => {
    saveEmailRowMock.mockRejectedValueOnce(new Error('500'));
    const user = userEvent.setup();
    renderWithQueryClient(<AccountNotificationsPanel />);
    await screen.findByTestId('notifications-matrix');

    await user.click(switchOf('weekly'));
    await waitFor(() =>
      expect(notifyMock.error).toHaveBeenCalledWith(copy(K.saveFailed)),
    );
    await waitFor(() =>
      expect(switchOf('weekly')).toHaveAttribute('aria-checked', 'true'),
    );
  });

  it('shows one skeleton while the preferences load, and no matrix', () => {
    getEmailKindsMock.mockReturnValue(new Promise(() => {}));
    renderWithQueryClient(<AccountNotificationsPanel />);
    expect(screen.getByTestId('notifications-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('notifications-matrix')).not.toBeInTheDocument();
  });

  it('offers a retry when the preferences fetch fails', async () => {
    getEmailKindsMock.mockRejectedValueOnce(new Error('500'));
    const user = userEvent.setup();
    renderWithQueryClient(<AccountNotificationsPanel />);

    const error = await screen.findByTestId('notifications-error');
    expect(error).toHaveTextContent(copy(K.loadFailed));
    // Never a matrix of guesses on a failed read.
    expect(screen.queryByTestId('notifications-matrix')).not.toBeInTheDocument();

    await user.click(within(error).getByTestId('retry-button'));
    expect(await screen.findByTestId('notifications-matrix')).toBeInTheDocument();
    expect(getEmailKindsMock).toHaveBeenCalledTimes(2);
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithQueryClient(<AccountNotificationsPanel />);
    await screen.findByTestId('notifications-matrix');
    expect(await axe(container)).toHaveNoViolations();
  });
});
