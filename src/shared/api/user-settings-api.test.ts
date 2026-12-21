import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock, patchMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  patchMock: vi.fn(),
}));
vi.mock('@/core/http/api.ts', () => ({ api: { get: getMock, patch: patchMock } }));

import { fetchUserSettings, saveSignInWorkspace } from './user-settings-api.ts';

beforeEach(() => {
  vi.resetAllMocks();
});

describe('fetchUserSettings', () => {
  it('reads the pinned organization and the account’s theme from GET /users/me/settings', async () => {
    getMock.mockResolvedValue({
      data: {
        language: 'en',
        default_organization_id: 'org_acmetenant0000000001',
        is_dark_mode_enabled: true,
      },
    });

    await expect(fetchUserSettings()).resolves.toEqual({
      signInWorkspaceId: 'org_acmetenant0000000001',
      isDarkModeEnabled: true,
    });
    expect(getMock).toHaveBeenCalledWith('/users/me/settings');
  });

  it('reads Light as false', async () => {
    getMock.mockResolvedValue({ data: { is_dark_mode_enabled: false } });
    await expect(fetchUserSettings()).resolves.toMatchObject({
      isDarkModeEnabled: false,
    });
  });

  it('reads null, and a backend that predates a field, as null', async () => {
    getMock.mockResolvedValueOnce({
      data: { default_organization_id: null, is_dark_mode_enabled: null },
    });
    await expect(fetchUserSettings()).resolves.toEqual({
      signInWorkspaceId: null,
      isDarkModeEnabled: null,
    });

    getMock.mockResolvedValueOnce({ data: { language: 'en' } });
    await expect(fetchUserSettings()).resolves.toEqual({
      signInWorkspaceId: null,
      isDarkModeEnabled: null,
    });
  });
});

describe('saveSignInWorkspace', () => {
  it('sends only default_organization_id and answers what was saved', async () => {
    patchMock.mockResolvedValue({
      data: { default_organization_id: 'org_acmetenant0000000001' },
    });

    await expect(saveSignInWorkspace('org_acmetenant0000000001')).resolves.toBe(
      'org_acmetenant0000000001',
    );
    expect(patchMock).toHaveBeenCalledWith('/users/me/settings', {
      body: { default_organization_id: 'org_acmetenant0000000001' },
    });
  });

  it('sends null to go back to the organization used last', async () => {
    patchMock.mockResolvedValue({ data: { default_organization_id: null } });

    await expect(saveSignInWorkspace(null)).resolves.toBeNull();
    expect(patchMock).toHaveBeenCalledWith('/users/me/settings', {
      body: { default_organization_id: null },
    });
  });
});
