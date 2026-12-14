import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import { useDeleteContact } from '../useAudience/index.ts';
import type { DeletionInput } from '../useDeferredDeletion/index.ts';
import { AudienceActionsContext } from './audience-actions-context.ts';

/**
 * The audience page hands its contact deletion and account down to its child
 * routes: one contact's erase goes through the page's deferred deletions
 * (D34), so it outlives the drawer that asked for it.
 */
export function AudienceActionsProvider({
  schedule,
  accountId,
  children,
}: {
  /** The page's `useDeferredDeletion().schedule`. */
  schedule: (input: DeletionInput) => void;
  accountId: string | null;
  children: ReactNode;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const deleteContact = useDeleteContact(accountId);
  const removeContact = (contact: { id: string; handle: string }) =>
    schedule({
      ids: [contact.id],
      pendingMessage: t(AUDIENCE_KEYS.toast.deletingOne, { handle: contact.handle }),
      committedMessage: t(AUDIENCE_KEYS.toast.deletedOne, { handle: contact.handle }),
      commit: () => deleteContact.mutateAsync(contact.id),
    });
  return (
    <AudienceActionsContext value={{ removeContact, accountId }}>
      {children}
    </AudienceActionsContext>
  );
}
