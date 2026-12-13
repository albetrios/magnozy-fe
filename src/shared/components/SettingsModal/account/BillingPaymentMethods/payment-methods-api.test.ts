import { beforeEach, describe, expect, it, vi } from 'vitest';

const { deleteMock, postMock } = vi.hoisted(() => ({
  deleteMock: vi.fn(),
  postMock: vi.fn(),
}));
vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: { delete: deleteMock, post: postMock },
}));

import { makeDefaultPaymentMethod, removePaymentMethod } from './payment-methods-api.ts';

beforeEach(() => {
  deleteMock.mockReset().mockResolvedValue({ data: null });
  postMock.mockReset().mockResolvedValue({ data: null });
});

describe('payment-methods-api', () => {
  it('removes a card through its route', async () => {
    await removePaymentMethod('pm/1');
    expect(deleteMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/billing\/payment-methods\/pm%2F1$/),
    );
  });

  it('makes a card the default through its route', async () => {
    await makeDefaultPaymentMethod('pm_1');
    expect(postMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/billing\/payment-methods\/pm_1\/default$/),
    );
  });

  it('passes a failure on, never a pretend success', async () => {
    deleteMock.mockRejectedValue(new Error('404'));
    await expect(removePaymentMethod('pm_1')).rejects.toThrow('404');
  });
});
