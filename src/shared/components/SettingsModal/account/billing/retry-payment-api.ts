/**
 * Retry a past-due payment. meepzo-be has no route for it yet (D32; D-settings §5, SR:1556),
 * so this is a fixture that resolves after a beat — the card update path (Payment methods)
 * is the real way out today.
 *
 * REPLACE_WITH_API: POST /api/v1/billing/subscriptions/:id/retry-payment
 */
export async function retryPastDuePayment(_subscriptionId: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600));
}
