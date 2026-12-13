import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

const METHODS_API = `${API_BASE_PATH}/billing/payment-methods`;

/**
 * Detaches a saved card from the workspace's billing customer. meepzo-be lists cards and starts
 * a SetupIntent, but has no route to remove one yet: the call goes out as designed and fails
 * loudly (the caller toasts it) until the route lands — never a pretend success.
 *
 * REPLACE_WITH_API: DELETE /api/v1/billing/payment-methods/:id → 204
 */
export async function removePaymentMethod(paymentMethodId: string): Promise<void> {
  await apiClient.delete(`${METHODS_API}/${encodeURIComponent(paymentMethodId)}`);
}

/**
 * Makes a saved card the one renewals charge. Not in meepzo-be yet — see
 * {@link removePaymentMethod}.
 *
 * REPLACE_WITH_API: POST /api/v1/billing/payment-methods/:id/default → 204
 */
export async function makeDefaultPaymentMethod(paymentMethodId: string): Promise<void> {
  await apiClient.post(`${METHODS_API}/${encodeURIComponent(paymentMethodId)}/default`);
}
