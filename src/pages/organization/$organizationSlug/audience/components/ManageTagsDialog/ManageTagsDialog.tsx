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
import { segmentsNamingTag, type SegmentTags } from '../../shared/audience-segments.ts';
import {
  useDeleteTag,
  useMergeTag,
  useUpdateTag,
} from '../../shared/hooks/useAudience/index.ts';
import { useSegmentTags } from '../../shared/hooks/useAudienceSegments/index.ts';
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
 * "Used by 1 saved segment: {name}…" — the segments a change of `tags` reaches, or `null` for
 * none. While their names are not read (or older than the tags' own count), the count says it.
 */
function usedByLine(
  t: TFunction,
  tags: readonly ContactTag[],
  segments: readonly SegmentTags[] | undefined,
): string | null {
  const names = segments
    ? segmentsNamingTag(segments, ...tags.map(({ tag }) => tag))
    : [];
  if (names.length > 0) {
    return t(KEYS.usedBy, { count: names.length, names: names.join(', ') });
  }
  // One segment may use both tags of a merge, so the larger count is the sure one.
  const count = Math.max(0, ...tags.map((tag) => tag.used_by?.segment_count ?? 0));
  return count > 0 ? t(KEYS.usedByCount, { count }) : null;
}

/** A merge asked for: `from` goes into `into`. */
interface TagMerge {
  from: ContactTag;
  into: ContactTag;
}

/** The two confirms of Manage tags: a delete, and a merge of a tag a saved segment uses. */
function TagConfirms({
  deleting,
  onDeletingChange: setDeleting,
  merging,
  onMergingChange: setMerging,
  usedByOf,
  onDelete,
  onMerge,
}: {
  deleting: ContactTag | null;
  onDeletingChange: (tag: ContactTag | null) => void;
  merging: TagMerge | null;
  onMergingChange: (merge: TagMerge | null) => void;
  usedByOf: (...tags: ContactTag[]) => string | null;
  onDelete: (tag: ContactTag) => Promise<unknown>;
  onMerge: (merge: TagMerge) => Promise<unknown>;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  return (
    <>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(next) => {
          if (!next) setDeleting(null);
        }}
        title={t(AUDIENCE_KEYS.confirm.tagTitle, { tag: deleting?.tag ?? '' })}
        description={[
          t(AUDIENCE_KEYS.confirm.tagBody, { count: deleting?.contact_count ?? 0 }),
          deleting ? usedByOf(deleting) : null,
        ]
          .filter(Boolean)
          .join(' ')}
        confirmLabel={t(AUDIENCE_KEYS.confirm.deleteTag)}
        cancelLabel={t(AUDIENCE_KEYS.confirm.keep)}
        destructive
        onConfirm={async () => {
          if (deleting) await onDelete(deleting);
          setDeleting(null);
        }}
      />
      <ConfirmDialog
        open={merging !== null}
        onOpenChange={(next) => {
          if (!next) setMerging(null);
        }}
        title={t(AUDIENCE_KEYS.confirm.mergeTitle, {
          from: merging?.from.tag ?? '',
          to: merging?.into.tag ?? '',
        })}
        description={merging ? usedByOf(merging.from, merging.into) : null}
        confirmLabel={t(AUDIENCE_KEYS.confirm.mergeTag)}
        cancelLabel={t(AUDIENCE_KEYS.confirm.keep)}
        onConfirm={async () => {
          if (merging) await onMerge(merging);
          setMerging(null);
        }}
      />
    </>
  );
}

/**
 * Manage tags (audience.md › Manage tags, centred dialog 560px): every tag of
 * the account with its count — colour, rename, merge, delete for writers,
 * look-only for viewers. Tags are made on a contact or by automations (no
 * add field, as in the design). A saved segment keeps the tag's name when the tag
 * changes, so the rename, the merge and the delete of a tag one uses name it first;
 * a merge changes the segments of both its tags; tags nobody uses rename and merge at once.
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
  const [merging, setMerging] = useState<TagMerge | null>(null);
  const organizationId = useOrganizationId();
  const update = useUpdateTag();
  const merge = useMergeTag();
  const remove = useDeleteTag();
  const { data: segmentTags, refetch: readSegmentsAgain } = useSegmentTags(
    accountId,
    open && canWrite,
  );
  const usedByOf = (...changed: ContactTag[]) => usedByLine(t, changed, segmentTags);
  const namesUsing = (...used: ContactTag[]) =>
    segmentsNamingTag(segmentTags ?? [], ...used.map(({ tag }) => tag));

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
                    usedByOf={usedByOf}
                    canWrite={canWrite}
                    actions={{
                      onRecolour: (target, color) =>
                        update.mutate({ organizationId, accountId, tag: target, color }),
                      onRename: (target, name, joined) =>
                        update.mutate({
                          organizationId,
                          accountId,
                          tag: target,
                          name,
                          intoSegments: namesUsing(...joined),
                        }),
                      onMerge: (from, into) => {
                        if (usedByOf(from, into)) setMerging({ from, into });
                        else merge.mutate({ organizationId, accountId, from, into });
                      },
                      onDelete: (target) => {
                        setDeleting(target);
                        void readSegmentsAgain();
                      },
                      // A teammate may have saved a segment since the dialog opened.
                      onChoosing: () => void readSegmentsAgain(),
                    }}
                  />
                ))}
              </ul>
            ) : null}
          </ResponsiveDialogBody>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
      <TagConfirms
        deleting={deleting}
        onDeletingChange={setDeleting}
        merging={merging}
        onMergingChange={setMerging}
        usedByOf={usedByOf}
        onDelete={(tag) => remove.mutateAsync({ organizationId, accountId, tag })}
        onMerge={(pair) =>
          merge.mutateAsync({
            organizationId,
            accountId,
            ...pair,
            intoSegments: namesUsing(pair.into),
          })
        }
      />
    </>
  );
}
