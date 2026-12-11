import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock, patchMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  patchMock: vi.fn(),
}));
vi.mock('@/core/http/api.ts', () => ({ api: { get: getMock, patch: patchMock } }));

import { fetchSignInWorkspace, saveSignInWorkspace } from './user-settings-api.ts';

beforeEach(() => {
  vi.resetAllMocks();
});

describe('fetchSignInWorkspace', () => {
  it('reads the pinned organization from GET /users/me/settings', async () => {
    getMock.mockResolvedValue({
      data: { language: 'en', default_organization_id: 'org_acmetenant0000000001' },
    });

    await expect(fetchSignInWorkspace()).resolves.toBe('org_acmetenant0000000001');
    expect(getMock).toHaveBeenCalledWith('/users/me/settings');
  });

  it('reads null, and a backend that predates the field, as automatic', async () => {
    getMock.mockResolvedValueOnce({ data: { default_organization_id: null } });
    await expect(fetchSignInWorkspace()).resolves.toBeNull();

    getMock.mockResolvedValueOnce({ data: { language: 'en' } });
    await expect(fetchSignInWorkspace()).resolves.toBeNull();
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
