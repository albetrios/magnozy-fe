import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { AlertCircle } from '@/shared/icons/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../audience.constants.ts';
import type { Contact, ContactTag } from '../../shared/audience-contracts.ts';
import {
  useBulkDelete,
  useBulkTag,
  useRestoreBulkDeletion,
} from '../../shared/hooks/useAudience/index.ts';
import type { UndoableDeletionInput } from '../../shared/hooks/useDeferredDeletion/index.ts';
import { BulkTagDialog } from '../BulkTagDialog/index.ts';

/**
 * The bulk bar's two dialogs: Tag (add or remove one tag on the selection)
 * and the delete confirm. magnozy-be holds a bulk delete for 10 seconds, so it
 * starts at once and the toast's Undo restores it (B17).
 */
export function BulkDialogs({
  accountId,
  tags,
  tagging,
  onTaggingChange,
  deleting,
  onDeletingChange,
  startDeletion,
}: {
  accountId: string | null;
  tags: readonly ContactTag[];
  /** The people to tag, or `null` when the dialog is closed. */
  tagging: readonly Contact[] | null;
  onTaggingChange: (contacts: readonly Contact[] | null) => void;
  /** The people to delete, or `null` when the confirm is closed. */
  deleting: readonly Contact[] | null;
  onDeletingChange: (contacts: readonly Contact[] | null) => void;
  startDeletion: (input: UndoableDeletionInput) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const organizationId = useOrganizationId();
  const bulkTag = useBulkTag();
  const bulkDelete = useBulkDelete();
  const restore = useRestoreBulkDeletion(accountId);
  return (
    <>
      <BulkTagDialog
        open={tagging !== null}
        onOpenChange={(next) => {
          if (!next) onTaggingChange(null);
        }}
        count={tagging?.length ?? 0}
        tags={tags}
        busy={bulkTag.isPending}
        onSubmit={(action, tag) => {
          const contactIds = (tagging ?? []).map((contact) => contact.id);
          bulkTag.mutate(
            { organizationId, accountId, action, tag, selection: { contactIds } },
            { onSuccess: () => onTaggingChange(null) },
          );
        }}
      />
      <ConfirmDialog
        icon={AlertCircle}
        iconTone="blush"
        open={deleting !== null}
        onOpenChange={(next) => {
          if (!next) onDeletingChange(null);
        }}
        title={t(AUDIENCE_KEYS.confirm.deleteTitle, { count: deleting?.length ?? 0 })}
        description={t(AUDIENCE_KEYS.confirm.deleteBody)}
        confirmLabel={t(AUDIENCE_KEYS.confirm.delete)}
        cancelLabel={t(AUDIENCE_KEYS.confirm.keep)}
        destructive
        onConfirm={() => {
          const contactIds = (deleting ?? []).map((contact) => contact.id);
          const count = contactIds.length;
          onDeletingChange(null);
          startDeletion({
            ids: contactIds,
            startedMessage: t(AUDIENCE_KEYS.toast.deleted, { count }),
            start: () =>
              bulkDelete.mutateAsync({
                organizationId,
                accountId,
                selection: { contactIds },
              }),
            restore: (deletionId) => restore.mutateAsync(deletionId),
          });
        }}
      />
    </>
  );
}
