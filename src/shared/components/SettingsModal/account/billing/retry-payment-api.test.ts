import { beforeEach, describe, expect, it, vi } from 'vitest';

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { post: postMock } }));

import { retryPastDuePayment } from './retry-payment-api.ts';

beforeEach(() => {
  postMock.mockReset();
});

describe('retryPastDuePayment', () => {
  it('posts to the retry route and reads a paid answer', async () => {
    postMock.mockResolvedValue({
      data: { status: 'paid', invoice_id: 'in_1', next_action_url: null },
    });
    await expect(retryPastDuePayment('sub/1')).resolves.toEqual({
      status: 'paid',
      invoiceId: 'in_1',
      nextActionUrl: null,
      failureMessage: null,
    });
    expect(postMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/billing\/subscriptions\/sub%2F1\/retry-payment$/),
    );
  });

  it('reads the refusal reason and the confirm page', async () => {
    postMock.mockResolvedValueOnce({
      data: {
        status: 'failed',
        invoice_id: 'in_1',
        next_action_url: null,
        failure_message: 'Declined.',
      },
    });
    expect((await retryPastDuePayment('sub_1')).failureMessage).toBe('Declined.');
    postMock.mockResolvedValueOnce({
      data: {
        status: 'requires_action',
        invoice_id: 'in_1',
        next_action_url: 'https://invoice.stripe.com/i/1',
      },
    });
    expect((await retryPastDuePayment('sub_1')).nextActionUrl).toBe(
      'https://invoice.stripe.com/i/1',
    );
  });

  it('passes a refused retry on', async () => {
    postMock.mockRejectedValue(new Error('no_open_invoice'));
    await expect(retryPastDuePayment('sub_1')).rejects.toThrow('no_open_invoice');
  });
});
