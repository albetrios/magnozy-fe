import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

const ME_API = `${API_BASE_PATH}/auth/me`;

/** One row of `GET /auth/me/auth-methods` (meepzo-be auth.serializer.ts:21). */
const authMethodWire = z.object({
  id: z.string(),
  method_type: z.string(),
  provider: z.string().nullable().optional(),
  verified_at: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
});

/**
 * One way the account can sign in (password, OAuth provider), as the security panel lists
 * it.
 */
export interface SignInMethod {
  id: string;
  methodType: string;
  provider: string | null;
  linkedAt: string | null;
}

/** The OAuth `method_type` (meepzo-be auth-method.constants.ts:25). */
const OAUTH_METHOD_TYPE = 'OAUTH';

/** The signed-in person's sign-in ways. */
export async function listSignInMethods(): Promise<SignInMethod[]> {
  const res = await apiClient.get<unknown>(`${ME_API}/auth-methods`);
  return z
    .array(authMethodWire)
    .parse(res.data)
    .map((row) => ({
      id: row.id,
      methodType: row.method_type,
      provider: row.provider ?? null,
      linkedAt: row.verified_at ?? row.created_at ?? null,
    }));
}

/** The linked OAuth row for one provider (`google`), or null. */
export function findProviderMethod(
  methods: readonly SignInMethod[],
  provider: string,
): SignInMethod | null {
  return (
    methods.find(
      (method) =>
        method.methodType === OAUTH_METHOD_TYPE &&
        method.provider?.toLowerCase() === provider,
    ) ?? null
  );
}

/**
 * Unlink a sign-in way (`DELETE /auth/me/auth-methods/{id}`, strong step-up;
 * the email code and the last way can never go — 409).
 */
export async function removeSignInMethod(id: string): Promise<void> {
  await apiClient.delete(`${ME_API}/auth-methods/${encodeURIComponent(id)}`);
}

const oauthStartWire = z.object({
  redirect_url: z.string().optional(),
  url: z.string().optional(),
});

/**
 * Start linking a provider (`GET /auth/oauth/{provider}?intent=link`, AT12): needs the
 * bearer and a recent step-up; answers the provider's authorize URL.
 */
export async function startProviderLink(provider: string): Promise<string> {
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/auth/oauth/${encodeURIComponent(provider)}?intent=link`,
  );
  const wire = oauthStartWire.parse(res.data);
  const url = wire.redirect_url ?? wire.url;
  if (!url) throw new Error('No authorize URL');
  return url;
}

/** `GET /auth/me/trusted-devices` (auth-trusted-device.serializer.ts:10). */
const trustedDeviceWire = z.object({
  id: z.string(),
  browser: z.string().nullable(),
  device: z.string().nullable(),
  is_current: z.boolean(),
  created_at: z.string(),
  expires_at: z.string(),
});

/** A trusted device that may skip the second factor, as the security panel lists it. */
export interface TrustedDevice {
  id: string;
  browser: string | null;
  device: string | null;
  isCurrent: boolean;
  expiresAt: string;
}

/** Live trusted devices, newest first, at most 10. */
export async function listTrustedDevices(): Promise<TrustedDevice[]> {
  const res = await apiClient.get<unknown>(`${ME_API}/trusted-devices`);
  return z
    .array(trustedDeviceWire)
    .parse(res.data)
    .map((row) => ({
      id: row.id,
      browser: row.browser,
      device: row.device,
      isCurrent: row.is_current,
      expiresAt: row.expires_at,
    }));
}

/** End one trusted device (strong step-up). */
export async function revokeTrustedDevice(id: string): Promise<void> {
  await apiClient.delete(`${ME_API}/trusted-devices/${encodeURIComponent(id)}`);
}

/**
 * "Revoke all": meepzo-be has no bulk route, so each live device is revoked in turn
 * (one step-up window covers them). A 404 means it already ended — not a failure.
 */
export async function revokeAllTrustedDevices(ids: readonly string[]): Promise<void> {
  for (const id of ids) {
    await revokeTrustedDevice(id);
  }
}

const recoveryCodesWire = z.object({ recovery_codes: z.array(z.string()) });

/** Replace the 2FA recovery codes (`POST /auth/me/mfa/recovery-codes`, body `{}`). */
export async function regenerateRecoveryCodes(): Promise<string[]> {
  const res = await apiClient.post<unknown>(`${ME_API}/mfa/recovery-codes`, {});
  return recoveryCodesWire.parse(res.data).recovery_codes;
}

/** A device's label: "Chrome on macOS", the one part known, or null. */
export function trustedDeviceLabel(device: TrustedDevice): string | null {
  if (device.browser && device.device) return `${device.browser} · ${device.device}`;
  return device.browser ?? device.device;
}
