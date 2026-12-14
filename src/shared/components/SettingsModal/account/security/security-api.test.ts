import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  findProviderMethod,
  listTrustedDevices,
  regenerateRecoveryCodes,
  revokeAllTrustedDevices,
  trustedDeviceLabel,
} from './security-api.ts';

const getMock = vi.fn();
const postMock = vi.fn();
const deleteMock = vi.fn();

vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: {
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    delete: (...args: unknown[]) => deleteMock(...args),
  },
}));

describe('security-api', () => {
  beforeEach(() => {
    getMock.mockReset();
    postMock.mockReset();
    deleteMock.mockReset();
  });

  it('maps trusted devices', async () => {
    getMock.mockResolvedValue({
      data: [
        {
          id: 'td_1',
          browser: 'Chrome',
          device: 'macOS',
          user_agent: null,
          is_current: true,
          created_at: '2026-12-01T00:00:00.000Z',
          last_used_at: null,
          expires_at: '2026-12-31T00:00:00.000Z',
        },
      ],
    });
    const [device] = await listTrustedDevices();
    expect(device).toEqual({
      id: 'td_1',
      browser: 'Chrome',
      device: 'macOS',
      isCurrent: true,
      expiresAt: '2026-12-31T00:00:00.000Z',
    });
    expect(device && trustedDeviceLabel(device)).toBe('Chrome · macOS');
  });

  it('revokes every device with one call to the bulk route', async () => {
    deleteMock.mockResolvedValue({});
    await revokeAllTrustedDevices();
    expect(deleteMock).toHaveBeenCalledOnce();
    expect(deleteMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/me\/trusted-devices$/),
    );
  });

  it('regenerates recovery codes with an empty body', async () => {
    postMock.mockResolvedValue({ data: { recovery_codes: ['x', 'y'] } });
    await expect(regenerateRecoveryCodes()).resolves.toEqual(['x', 'y']);
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/mfa/recovery-codes'),
      {},
    );
  });

  it('finds the linked Google row', () => {
    const rows = [
      { id: 'e', methodType: 'EMAIL_CODE', provider: null, linkedAt: null },
      { id: 'g', methodType: 'OAUTH', provider: 'google', linkedAt: null },
    ];
    expect(findProviderMethod(rows, 'google')?.id).toBe('g');
    expect(findProviderMethod(rows.slice(0, 1), 'google')).toBeNull();
  });
});
