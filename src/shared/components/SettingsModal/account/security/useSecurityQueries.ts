import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';

import * as api from './security-api.ts';

/** Shares StepUpDialog's key so a link/unlink refreshes its factor choice too. */
const signInMethodsKey = ['auth', 'auth-methods'] as const;
const trustedDevicesKey = ['auth', 'trusted-devices'] as const;

/** TanStack Query hook for the account's sign-in methods. */
export function useSignInMethods() {
  return useAppQuery({
    queryKey: signInMethodsKey,
    queryFn: api.listSignInMethods,
    notifyOnError: false,
  });
}

/** Mutation that removes one sign-in method, then refreshes the list. */
export function useRemoveSignInMethod() {
  return useAppMutation({
    mutationFn: (id: string) => api.removeSignInMethod(id),
    invalidateKeys: [signInMethodsKey],
  });
}

/** TanStack Query hook for the account's trusted devices; runs only while `enabled`. */
export function useTrustedDevices(enabled: boolean) {
  return useAppQuery({
    queryKey: trustedDevicesKey,
    queryFn: api.listTrustedDevices,
    notifyOnError: false,
    enabled,
  });
}

/** Mutation that revokes one trusted device, then refreshes the list. */
export function useRevokeTrustedDevice() {
  return useAppMutation({
    mutationFn: (id: string) => api.revokeTrustedDevice(id),
    invalidateKeys: [trustedDevicesKey],
  });
}

/** Mutation that revokes every listed trusted device, then refreshes the list. */
export function useRevokeAllTrustedDevices() {
  return useAppMutation({
    mutationFn: (ids: readonly string[]) => api.revokeAllTrustedDevices(ids),
    invalidateKeys: [trustedDevicesKey],
  });
}

/** Mutation that regenerates the account's two-factor recovery codes. */
export function useRegenerateRecoveryCodes() {
  return useAppMutation({
    mutationFn: () => api.regenerateRecoveryCodes(),
    notifyOnError: false,
  });
}
