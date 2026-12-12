import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';

import * as api from './security-api.ts';

/** Shares StepUpDialog's key so a link/unlink refreshes its factor choice too. */
export const signInMethodsKey = ['auth', 'auth-methods'] as const;
export const trustedDevicesKey = ['auth', 'trusted-devices'] as const;

export function useSignInMethods() {
  return useAppQuery({
    queryKey: signInMethodsKey,
    queryFn: api.listSignInMethods,
    notifyOnError: false,
  });
}

export function useRemoveSignInMethod() {
  return useAppMutation({
    mutationFn: (id: string) => api.removeSignInMethod(id),
    invalidateKeys: [signInMethodsKey],
  });
}

export function useTrustedDevices(enabled: boolean) {
  return useAppQuery({
    queryKey: trustedDevicesKey,
    queryFn: api.listTrustedDevices,
    notifyOnError: false,
    enabled,
  });
}

export function useRevokeTrustedDevice() {
  return useAppMutation({
    mutationFn: (id: string) => api.revokeTrustedDevice(id),
    invalidateKeys: [trustedDevicesKey],
  });
}

export function useRevokeAllTrustedDevices() {
  return useAppMutation({
    mutationFn: (ids: readonly string[]) => api.revokeAllTrustedDevices(ids),
    invalidateKeys: [trustedDevicesKey],
  });
}

export function useRegenerateRecoveryCodes() {
  return useAppMutation({
    mutationFn: () => api.regenerateRecoveryCodes(),
    notifyOnError: false,
  });
}
