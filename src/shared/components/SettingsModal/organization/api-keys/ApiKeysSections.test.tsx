import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import i18n from '@/lib/i18n/i18n.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

/** The copy as the bundle renders it — never the English literal. */
const copy = (key: string, values?: Record<string, unknown>) =>
  i18n.t(key, { ns: SETTINGS_NS, lng: 'en', ...values });

const K = SETTINGS_KEYS.panels.integrations.page;

const {
  useApiKeysMock,
  createMutateAsync,
  revokeMutateAsync,
  rotateMutateAsync,
  turnOnMutateAsync,
  copyMock,
  notifySuccessMock,
  notifyErrorMock,
} = vi.hoisted(() => ({
  useApiKeysMock: vi.fn(),
  createMutateAsync: vi.fn(),
  revokeMutateAsync: vi.fn(),
  rotateMutateAsync: vi.fn(),
  turnOnMutateAsync: vi.fn(),
  copyMock: vi.fn(),
  notifySuccessMock: vi.fn(),
  notifyErrorMock: vi.fn(),
}));

vi.mock('@/shared/hooks/useApiKeys/index.ts', () => ({
  useApiKeys: useApiKeysMock,
  useCreateApiKey: () => ({ mutateAsync: createMutateAsync, isPending: false }),
  useRevokeApiKey: () => ({ mutateAsync: revokeMutateAsync }),
  useRotateApiKey: () => ({ mutateAsync: rotateMutateAsync }),
  useTurnOnApiKey: () => ({ mutateAsync: turnOnMutateAsync, isPending: false }),
}));
vi.mock('@/shared/hooks/useAssignablePermissions/index.ts', () => ({
  useAssignablePermissions: () => ({
    rows: [{ code: 'organization:read', name: 'View Organization', category: 'tenancy' }],
    isPending: false,
    isError: false,
  }),
}));
vi.mock('@/lib/sensitive-clipboard.ts', () => ({ copySensitiveText: copyMock }));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: notifySuccessMock, error: notifyErrorMock, info: vi.fn() },
}));

import { ApiKeysSections } from './ApiKeysSections.tsx';

const KEY = {
  id: 'key_1',
  name: 'CI deploy key',
  prefix: 'sk_live_abc',
  createdAt: '2026-01-15T00:00:00.000Z',
};

function keysResult(overrides: Record<string, unknown> = {}) {
  return {
    rows: [KEY],
    isPending: false,
    isError: false,
    isSuccess: true,
    isFetching: false,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: vi.fn(),
    refetch: vi.fn(),
    ...overrides,
  };
}

function setCanManage(value: boolean) {
  useAuthStore.setState({
    user: { id: 'u', email: 'a@b.test', role: 'user' },
    isAuthenticated: true,
  });
  useOrganizationStore.setState({
    organizationType: 'TEAM',
    permissions: value ? ['api-key:manage'] : [],
    permissionsResolved: true,
  });
}

async function renderSections() {
  renderWithProviders(<ApiKeysSections />);
  await screen.findByTestId('apikeys-list-section');
}

beforeEach(() => {
  vi.resetAllMocks();
  useApiKeysMock.mockReturnValue(keysResult());
  revokeMutateAsync.mockResolvedValue(undefined);
  copyMock.mockResolvedValue(true);
  setCanManage(true);
});

describe('ApiKeysSections', () => {
  it('shows a skeleton while the keys load', async () => {
    useApiKeysMock.mockReturnValue(
      keysResult({ rows: [], isPending: true, isSuccess: false }),
    );
    await renderSections();
    expect(screen.getByTestId('apikeys-loading')).toBeInTheDocument();
  });

  it('shows the empty state with no keys', async () => {
    useApiKeysMock.mockReturnValue(keysResult({ rows: [] }));
    await renderSections();
    expect(screen.getByTestId('apikeys-empty')).toHaveTextContent(copy(K.empty));
  });

  it('offers a retry when the list fails', async () => {
    const refetch = vi.fn();
    useApiKeysMock.mockReturnValue(
      keysResult({ rows: [], isError: true, isSuccess: false, refetch }),
    );
    await renderSections();
    await userEvent.click(
      within(screen.getByTestId('apikeys-error')).getByRole('button'),
    );
    expect(refetch).toHaveBeenCalled();
  });

  it('gives a manager the create form and row actions', async () => {
    await renderSections();
    expect(await axe(document.body)).toHaveNoViolations();
    expect(screen.getByTestId('apikeys-create')).toBeInTheDocument();
    expect(screen.getByTestId('apikey-row')).toHaveTextContent('CI deploy key');
    expect(
      screen.getByRole('button', { name: copy(K.rotateAria, { name: 'CI deploy key' }) }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('apikey-revoke-key_1')).toBeInTheDocument();
  });

  it('is read-only without api-key:manage', async () => {
    setCanManage(false);
    await renderSections();
    expect(screen.queryByTestId('apikeys-create')).not.toBeInTheDocument();
    expect(screen.queryByTestId('apikey-revoke-key_1')).not.toBeInTheDocument();
    expect(screen.queryByTestId('apikey-rotate-key_1')).not.toBeInTheDocument();
    expect(screen.getByText(copy(K.readOnly))).toBeInTheDocument();
  });

  it('creates a key and shows its secret once, then copies and closes', async () => {
    createMutateAsync.mockResolvedValue({
      ...KEY,
      id: 'key_2',
      name: 'Zapier',
      secret: 'sk_live_secret',
    });
    const user = userEvent.setup();
    await renderSections();
    const create = screen.getByTestId('apikey-create');
    expect(create).toBeDisabled();
    await user.type(screen.getByLabelText(copy(K.nameLabel)), '  Zapier ');
    await user.click(screen.getByTestId('apikey-expiry-month'));
    expect(screen.getByTestId('apikey-expiry-month')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(create);
    expect(createMutateAsync).toHaveBeenCalledWith({
      name: 'Zapier',
      scopes: ['organization:read'],
      expiresInDays: 30,
    });
    const secret = await screen.findByTestId('apikey-secret');
    expect(within(secret).getByTestId('apikey-secret-value')).toHaveTextContent(
      'sk_live_secret',
    );
    expect(screen.queryByTestId('apikey-secret-cancel')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('apikey-secret-confirm'));
    expect(copyMock).toHaveBeenCalledWith('sk_live_secret');
    expect(notifySuccessMock).toHaveBeenCalledWith(copy(K.copied));
    await waitFor(() =>
      expect(screen.queryByTestId('apikey-secret')).not.toBeInTheDocument(),
    );
  });

  it('revokes a key after the confirm', async () => {
    const user = userEvent.setup();
    await renderSections();
    await user.click(screen.getByTestId('apikey-revoke-key_1'));
    expect(
      await screen.findByText(copy(K.revokeTitle, { name: 'CI deploy key' })),
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('apikey-revoke-confirm-confirm'));
    expect(revokeMutateAsync).toHaveBeenCalledWith('key_1');
    await waitFor(() =>
      expect(screen.queryByTestId('apikey-revoke-confirm')).not.toBeInTheDocument(),
    );
  });
  describe('an expired key (Round 2 #22, C3)', () => {
    const EXPIRED = {
      ...KEY,
      id: 'key_old',
      name: 'Old key',
      expiresAt: '2020-01-01T00:00:00.000Z',
    };
    const LIVE = { ...KEY, expiresAt: '2999-01-01T00:00:00.000Z' };

    it('says it expired and offers only Revoke', async () => {
      useApiKeysMock.mockReturnValue(keysResult({ rows: [LIVE, EXPIRED] }));
      await renderSections();
      const [live, expired] = screen.getAllByTestId('apikey-row');
      expect(expired).toHaveTextContent(/expired Jan 1, 2020|expired 1 Jan 2020/);
      expect(screen.queryByTestId('apikey-rotate-key_old')).not.toBeInTheDocument();
      expect(screen.getByTestId('apikey-revoke-key_old')).toBeInTheDocument();
      expect(live).toHaveTextContent('expires');
      expect(screen.getByTestId('apikey-rotate-key_1')).toBeInTheDocument();
      expect(screen.getByTestId('apikeys-expired-note')).toHaveTextContent(
        copy(K.expiredNote),
      );
    });

    it("shows the server's line and reads the list again when a rotate is refused as expired", async () => {
      const user = userEvent.setup();
      const refetch = vi.fn();
      useApiKeysMock.mockReturnValue(keysResult({ rows: [LIVE], refetch }));
      rotateMutateAsync.mockRejectedValue(
        new HttpError('Conflict', 409, '/rotate', 'POST', {
          error: {
            code: 'conflict',
            reason: 'api_key_expired',
            detail: 'This key has expired. Create a new key instead.',
          },
        }),
      );
      await renderSections();
      expect(screen.queryByTestId('apikeys-expired-note')).not.toBeInTheDocument();
      await user.click(screen.getByTestId('apikey-rotate-key_1'));
      await user.click(await screen.findByTestId('apikey-rotate-confirm-confirm'));
      await waitFor(() =>
        expect(notifyErrorMock).toHaveBeenCalledWith(copy(K.expiredRefused)),
      );
      expect(refetch).toHaveBeenCalled();
      await waitFor(() =>
        expect(screen.queryByTestId('apikey-rotate-confirm')).not.toBeInTheDocument(),
      );
    });
  });

  describe('a turned-off key (Round 3 bug 34)', () => {
    const OFF = { ...KEY, id: 'key_off', name: 'Off key', isTurnedOff: true };

    it('says so and offers Turn on in place of Rotate', async () => {
      const user = userEvent.setup();
      turnOnMutateAsync.mockResolvedValue(KEY);
      useApiKeysMock.mockReturnValue(keysResult({ rows: [KEY, OFF] }));
      await renderSections();
      expect(screen.getByTestId('apikey-turned-off-key_off')).toHaveTextContent(
        copy(K.turnedOff),
      );
      expect(screen.queryByTestId('apikey-turned-off-key_1')).not.toBeInTheDocument();
      expect(screen.queryByTestId('apikey-rotate-key_off')).not.toBeInTheDocument();
      expect(screen.getByTestId('apikey-revoke-key_off')).toBeInTheDocument();
      expect(screen.getByTestId('apikeys-turned-off-note')).toBeInTheDocument();
      await user.click(screen.getByTestId('apikey-turn-on-key_off'));
      expect(turnOnMutateAsync).toHaveBeenCalledWith('key_off');
    });

    it('offers no Turn on for an expired one — it would still not work', async () => {
      useApiKeysMock.mockReturnValue(
        keysResult({ rows: [{ ...OFF, expiresAt: '2020-01-01T00:00:00.000Z' }] }),
      );
      await renderSections();
      expect(screen.getByTestId('apikey-turned-off-key_off')).toBeInTheDocument();
      expect(screen.queryByTestId('apikey-turn-on-key_off')).not.toBeInTheDocument();
      expect(screen.queryByTestId('apikeys-turned-off-note')).not.toBeInTheDocument();
    });

    it('shows a person who may not manage keys the tag and no button', async () => {
      setCanManage(false);
      useApiKeysMock.mockReturnValue(keysResult({ rows: [OFF] }));
      await renderSections();
      expect(screen.getByTestId('apikey-turned-off-key_off')).toBeInTheDocument();
      expect(screen.queryByTestId('apikey-turn-on-key_off')).not.toBeInTheDocument();
    });

    it('says why and reads the list again when a rotate finds the key turned off', async () => {
      const user = userEvent.setup();
      const refetch = vi.fn();
      useApiKeysMock.mockReturnValue(keysResult({ refetch }));
      rotateMutateAsync.mockRejectedValue(
        new HttpError('Conflict', 409, '/rotate', 'POST', {
          error: { code: 'conflict', reason: 'api_key_revoked' },
        }),
      );
      await renderSections();
      await user.click(screen.getByTestId('apikey-rotate-key_1'));
      await user.click(await screen.findByTestId('apikey-rotate-confirm-confirm'));
      await waitFor(() =>
        expect(notifyErrorMock).toHaveBeenCalledWith(copy(K.turnedOffRefused)),
      );
      expect(refetch).toHaveBeenCalled();
    });

    it('says a refused turn-on', async () => {
      const user = userEvent.setup();
      turnOnMutateAsync.mockRejectedValue(new Error('refused'));
      useApiKeysMock.mockReturnValue(keysResult({ rows: [OFF] }));
      await renderSections();
      await user.click(screen.getByTestId('apikey-turn-on-key_off'));
      await waitFor(() => expect(notifyErrorMock).toHaveBeenCalledTimes(1));
    });
  });

  describe('a key the person cannot manage (Round 2 #29, C2)', () => {
    const OWNERS = { ...KEY, id: 'key_owner', name: 'Owner key', canManage: false };

    it('offers neither Rotate nor Revoke on that row, and says who can change it', async () => {
      useApiKeysMock.mockReturnValue(keysResult({ rows: [KEY, OWNERS] }));
      await renderSections();
      expect(screen.queryByTestId('apikey-rotate-key_owner')).not.toBeInTheDocument();
      expect(screen.queryByTestId('apikey-revoke-key_owner')).not.toBeInTheDocument();
      expect(screen.getByTestId('apikey-locked-key_owner')).toHaveTextContent(
        copy(K.creatorOutranks),
      );
      // Its own key keeps both.
      expect(screen.getByTestId('apikey-rotate-key_1')).toBeInTheDocument();
      expect(screen.getByTestId('apikey-revoke-key_1')).toBeInTheDocument();
    });

    it("says the server's refusal and reads the list again when a revoke is refused", async () => {
      const user = userEvent.setup();
      const refetch = vi.fn();
      useApiKeysMock.mockReturnValue(keysResult({ refetch }));
      revokeMutateAsync.mockRejectedValue(
        new HttpError('Forbidden', 403, '/api-keys/key_1', 'DELETE', {
          error: { code: 'forbidden', reason: 'api_key_creator_outranks_caller' },
        }),
      );
      await renderSections();
      await user.click(screen.getByTestId('apikey-revoke-key_1'));
      await user.click(await screen.findByTestId('apikey-revoke-confirm-confirm'));
      await waitFor(() => expect(refetch).toHaveBeenCalled());
      expect(notifyErrorMock).toHaveBeenCalledWith(copy(K.creatorOutranks));
      await waitFor(() =>
        expect(screen.queryByTestId('apikey-revoke-confirm')).not.toBeInTheDocument(),
      );
    });

    it('says the same line when a rotate is refused for a key now out of reach', async () => {
      const user = userEvent.setup();
      const refetch = vi.fn();
      useApiKeysMock.mockReturnValue(keysResult({ refetch }));
      rotateMutateAsync.mockRejectedValue(
        new HttpError('Forbidden', 403, '/rotate', 'POST', {
          error: { code: 'forbidden', reason: 'api_key_creator_outranks_caller' },
        }),
      );
      await renderSections();
      await user.click(screen.getByTestId('apikey-rotate-key_1'));
      await user.click(await screen.findByTestId('apikey-rotate-confirm-confirm'));
      await waitFor(() =>
        expect(notifyErrorMock).toHaveBeenCalledWith(copy(K.creatorOutranks)),
      );
      expect(refetch).toHaveBeenCalled();
    });

    it('any other revoke failure is said and keeps the confirm open', async () => {
      const user = userEvent.setup();
      revokeMutateAsync.mockRejectedValue(
        new HttpError('Server error', 500, '/api-keys/key_1', 'DELETE'),
      );
      useApiKeysMock.mockReturnValue(keysResult({}));
      await renderSections();
      await user.click(screen.getByTestId('apikey-revoke-key_1'));
      await user.click(await screen.findByTestId('apikey-revoke-confirm-confirm'));
      await waitFor(() => expect(notifyErrorMock).toHaveBeenCalledTimes(1));
      expect(screen.getByTestId('apikey-revoke-confirm')).toBeInTheDocument();
    });
  });
});
