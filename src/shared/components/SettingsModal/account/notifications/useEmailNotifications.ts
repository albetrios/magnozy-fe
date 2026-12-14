import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';

import {
  applyRow,
  type EmailKinds,
  type EmailRow,
  getEmailKinds,
  saveEmailRow,
} from './notification-kinds.ts';

const KEY = ['account', 'notification-email-kinds'] as const;

/**
 * TanStack Query hook for the account's email notification kinds. `enabled: false`
 * reads only what is cached (the phone Settings list's count).
 */
export function useEmailKinds({ enabled = true }: { enabled?: boolean } = {}) {
  return useAppQuery({
    queryKey: KEY,
    queryFn: getEmailKinds,
    notifyOnError: false,
    enabled,
  });
}

/**
 * Saves one row as it is flipped (H:7603 "Changes save as you make them"): the switch
 * moves at once, and a failed save moves it back (the caller toasts).
 */
export function useSaveEmailRow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ row, enabled }: { row: EmailRow; enabled: boolean }) =>
      saveEmailRow(row, enabled),
    onMutate: async ({ row, enabled }) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const previous = queryClient.getQueryData<EmailKinds>(KEY);
      if (previous) queryClient.setQueryData(KEY, applyRow(previous, row, enabled));
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(KEY, context.previous);
    },
    onSuccess: (next) => queryClient.setQueryData(KEY, next),
  });
}
