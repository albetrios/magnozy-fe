import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

const METHODS_API = `${API_BASE_PATH}/billing/payment-methods`;

/**
 * Detaches a saved card (Stripe's `pm_…` id) from the workspace's billing customer —
 * `DELETE /billing/payment-methods/:id` → 204. Errors reach the caller, which toasts them.
 */
export async function removePaymentMethod(paymentMethodId: string): Promise<void> {
  await apiClient.delete(`${METHODS_API}/${encodeURIComponent(paymentMethodId)}`);
}

/**
 * Makes a saved card the one renewals charge — `POST /billing/payment-methods/:id/default`
 * (no body; the client sends the `X-Idempotency-Key`). It answers the cards with
 * `is_default`; the caller re-reads the list.
 */
export async function makeDefaultPaymentMethod(paymentMethodId: string): Promise<void> {
  await apiClient.post(`${METHODS_API}/${encodeURIComponent(paymentMethodId)}/default`);
}
