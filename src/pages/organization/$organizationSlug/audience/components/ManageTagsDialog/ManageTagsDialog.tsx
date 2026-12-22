import type { TFunction } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Tag } from '@/shared/icons/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';
import type { ContactTag } from '../../shared/audience-contracts.ts';
import {
  useDeleteTag,
  useMergeTag,
  useUpdateTag,
} from '../../shared/hooks/useAudience/index.ts';
import { TagRow } from './TagRow.tsx';

const KEYS = AUDIENCE_KEYS.tags;

/** The line under the title: "{n} tags on @handle" (+ the viewer note) — none while loading. */
function subLine({
  t,
  loading,
  count,
  handle,
  canWrite,
}: {
  t: TFunction;
  loading: boolean;
  count: number;
  handle: string | null | undefined;
  canWrite: boolean;
}): string | null {
  if (loading) return null;
  const line = t(KEYS.sub, { count, handle: handle ?? t(KEYS.thisAccount) });
  return canWrite ? line : `${line} ${t(KEYS.viewerSub)}`;
}

/**
 * Manage tags (audience.md › Manage tags, centred dialog 560px): every tag of
 * the account with its count — colour, rename, merge, delete for writers,
 * look-only for viewers. Tags are made on a contact or by automations (no
 * add field, as in the design).
 */
export function ManageTagsDialog({
  open,
  onOpenChange,
  accountId,
  tags,
  canWrite,
  handle,
  loading = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId: string | null;
  tags: readonly ContactTag[];
  canWrite: boolean;
  /** The account's `@handle` (the line under the title). */
  handle?: string | null;
  /** The tags are still loading: a skeleton, never "0 tags" / "No tags yet". */
  loading?: boolean;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [deleting, setDeleting] = useState<ContactTag | null>(null);
  const organizationId = useOrganizationId();
  const update = useUpdateTag();
  const merge = useMergeTag();
  const remove = useDeleteTag();

  return (
    <>
      <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
        <ResponsiveDialogContent
          closeLabel={t(KEYS.close)}
          data-testid={AUDIENCE_TEST_IDS.tagsDialog}
          className="sm:max-w-140"
        >
          <ResponsiveDialogTitle>{t(KEYS.title)}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription aria-busy={loading || undefined}>
            {subLine({ t, loading, count: tags.length, handle, canWrite })}
          </ResponsiveDialogDescription>
          <ResponsiveDialogBody className="flex max-h-[min(60dvh,32rem)] flex-col gap-3 overflow-y-auto">
            {loading ? <PanelSkeleton testId={AUDIENCE_TEST_IDS.tagsLoading} /> : null}
            {!loading && tags.length === 0 ? (
              <EmptyState
                variant="compact"
                tone="lavender"
                icon={<Tag />}
                title={t(KEYS.empty)}
              />
            ) : null}
            {!loading && tags.length > 0 ? (
              <ul className="flex flex-col">
                {tags.map((tag) => (
                  <TagRow
                    key={tag.tag}
                    tag={tag}
                    others={tags.filter((other) => other.tag !== tag.tag)}
                    canWrite={canWrite}
                    actions={{
                      onRecolour: (target, color) =>
                        update.mutate({ organizationId, accountId, tag: target, color }),
                      onRename: (target, name) =>
                        update.mutate({ organizationId, accountId, tag: target, name }),
                      onMerge: (from, into) =>
                        merge.mutate({ organizationId, accountId, from, into }),
                      onDelete: setDeleting,
                    }}
                  />
                ))}
              </ul>
            ) : null}
          </ResponsiveDialogBody>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(next) => {
          if (!next) setDeleting(null);
        }}
        title={t(AUDIENCE_KEYS.confirm.tagTitle, { tag: deleting?.tag ?? '' })}
        description={t(AUDIENCE_KEYS.confirm.tagBody, {
          count: deleting?.contact_count ?? 0,
        })}
        confirmLabel={t(AUDIENCE_KEYS.confirm.deleteTag)}
        cancelLabel={t(AUDIENCE_KEYS.confirm.keep)}
        destructive
        onConfirm={async () => {
          if (deleting)
            await remove.mutateAsync({ organizationId, accountId, tag: deleting });
          setDeleting(null);
        }}
      />
    </>
  );
}
