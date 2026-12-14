import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

/** `POST /billing/subscriptions/:id/retry-payment` — the Payment retry object. */
const paymentRetryWire = z.object({
  status: z.enum(['paid', 'failed', 'requires_action']),
  invoice_id: z.string(),
  next_action_url: z.string().nullable().optional(),
  failure_message: z.string().nullable().optional(),
});

/** How a retried past-due payment went. */
export interface PaymentRetry {
  status: 'paid' | 'failed' | 'requires_action';
  invoiceId: string;
  /** Stripe's hosted invoice page to confirm the card (3-D Secure) on `requires_action`. */
  nextActionUrl: string | null;
  /** Why the card was refused, in the request language, on `failed`. */
  failureMessage: string | null;
}

/**
 * Charges a past-due (or unpaid) subscription's open invoice again with the default card.
 * A refusal is an answer (`failed`), not an error; `409 subscription_not_past_due` and
 * `409 no_open_invoice` reject. Each call carries a fresh `X-Idempotency-Key`, so a new
 * try after `failed` is a new charge. The status itself moves when Stripe's event lands.
 */
export async function retryPastDuePayment(subscriptionId: string): Promise<PaymentRetry> {
  const res = await apiClient.post<unknown>(
    `${API_BASE_PATH}/billing/subscriptions/${encodeURIComponent(subscriptionId)}/retry-payment`,
  );
  const wire = paymentRetryWire.parse(res.data);
  return {
    status: wire.status,
    invoiceId: wire.invoice_id,
    nextActionUrl: wire.next_action_url ?? null,
    failureMessage: wire.failure_message ?? null,
  };
}
