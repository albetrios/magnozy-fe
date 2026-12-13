import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Tag } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';
import { type ContactTag, TAG_MAX_CHARACTERS } from '../../shared/audience-contracts.ts';
import { normalizeTag } from '../../shared/audience-tags.ts';
import {
  useCreateTag,
  useDeleteTag,
  useMergeTag,
  useUpdateTag,
} from '../../shared/hooks/useAudience/index.ts';
import { TagRow } from './TagRow.tsx';

const KEYS = AUDIENCE_KEYS.tags;

/**
 * Manage tags (audience.md › Manage tags, centred dialog 560px): every tag of
 * the account with its count — colour, rename, merge, delete for writers,
 * look-only for viewers — and a field to add a tag (fixture until meepzo-be
 * has a create route, `REPLACE_WITH_API`).
 */
export function ManageTagsDialog({
  open,
  onOpenChange,
  accountId,
  tags,
  canWrite,
  handle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId: string | null;
  tags: readonly ContactTag[];
  canWrite: boolean;
  /** The account's `@handle` (the line under the title). */
  handle?: string | null;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [draft, setDraft] = useState('');
  const [deleting, setDeleting] = useState<ContactTag | null>(null);
  const create = useCreateTag(accountId);
  const update = useUpdateTag(accountId);
  const merge = useMergeTag(accountId);
  const remove = useDeleteTag(accountId);

  const add = () => {
    const name = normalizeTag(draft);
    if (!name) return;
    create.mutate({ name, color: 'gray' }, { onSuccess: () => setDraft('') });
  };

  return (
    <>
      <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
        <ResponsiveDialogContent
          closeLabel={t(KEYS.close)}
          data-testid={AUDIENCE_TEST_IDS.tagsDialog}
          className="sm:max-w-140"
        >
          <ResponsiveDialogTitle>{t(KEYS.title)}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            {t(KEYS.sub, { count: tags.length, handle: handle ?? t(KEYS.thisAccount) })}
            {canWrite ? null : ` ${t(KEYS.viewerSub)}`}
          </ResponsiveDialogDescription>
          <ResponsiveDialogBody className="flex max-h-[min(60dvh,32rem)] flex-col gap-3 overflow-y-auto">
            {canWrite ? (
              <div className="flex items-center gap-2">
                <Input
                  value={draft}
                  maxLength={TAG_MAX_CHARACTERS}
                  placeholder={t(KEYS.newPlaceholder)}
                  aria-label={t(KEYS.newLabel)}
                  data-testid={AUDIENCE_TEST_IDS.tagCreateInput}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') add();
                  }}
                />
                <Button
                  type="button"
                  isLoading={create.isPending}
                  data-testid={AUDIENCE_TEST_IDS.tagCreate}
                  onClick={add}
                >
                  {t(KEYS.create)}
                </Button>
              </div>
            ) : null}
            {tags.length === 0 ? (
              <EmptyState
                variant="compact"
                tone="lavender"
                icon={<Tag />}
                title={t(KEYS.empty)}
              />
            ) : (
              <ul className="flex flex-col">
                {tags.map((tag) => (
                  <TagRow
                    key={tag.tag}
                    tag={tag}
                    others={tags.filter((other) => other.tag !== tag.tag)}
                    canWrite={canWrite}
                    actions={{
                      onRecolour: (target, color) =>
                        update.mutate({ tag: target, color }),
                      onRename: (target, name) => update.mutate({ tag: target, name }),
                      onMerge: (from, into) => merge.mutate({ from, into }),
                      onDelete: setDeleting,
                    }}
                  />
                ))}
              </ul>
            )}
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
          if (deleting) await remove.mutateAsync(deleting);
          setDeleting(null);
        }}
      />
    </>
  );
}
