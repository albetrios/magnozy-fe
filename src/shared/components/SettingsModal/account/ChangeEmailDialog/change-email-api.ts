import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

const EMAIL_CHANGE_API = `${API_BASE_PATH}/auth/me/email-change`;

/** The new address (D56-style cap: 254, RFC 5321). */
export const changeEmailSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(254)),
});

/**
 * Ask to move the sign-in address (magnozy-be `POST /auth/me/email-change`,
 * auth.routes.ts:580): a 6-digit code goes to the new address. Needs a strong recent
 * step-up — the caller runs it through `useStepUpGuard`.
 */
export async function requestEmailChange(email: string): Promise<void> {
  await apiClient.post(EMAIL_CHANGE_API, { email });
}

/** Confirm with the code sent to the new address (`POST …/email-change/confirm`). */
export async function confirmEmailChange(code: string): Promise<void> {
  await apiClient.post(`${EMAIL_CHANGE_API}/confirm`, { code });
}

/** End a pending change (`DELETE …/email-change`). */
export async function cancelEmailChange(): Promise<void> {
  await apiClient.delete(EMAIL_CHANGE_API);
}
