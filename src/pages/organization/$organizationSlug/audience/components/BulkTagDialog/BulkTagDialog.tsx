import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { notify } from '@/shared/notify/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';
import { type ContactTag, TAG_MAX_CHARACTERS } from '../../shared/audience-contracts.ts';
import { normalizeTag } from '../../shared/audience-tags.ts';

/** How many of the account's tags the dialog offers as one-tap picks. */
const QUICK_TAGS = 4;

/**
 * Tag the selected people (audience.md › Bulk tag): type a tag — or tap one
 * of the four most used — then Add tag or Remove tag. An empty field asks
 * for a tag first.
 */
export function BulkTagDialog({
  open,
  onOpenChange,
  count,
  tags,
  busy,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** How many people are selected. */
  count: number;
  tags: readonly ContactTag[];
  busy: boolean;
  onSubmit: (action: 'add_tag' | 'remove_tag', tag: string) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [draft, setDraft] = useState('');
  const submit = (action: 'add_tag' | 'remove_tag') => {
    const tag = normalizeTag(draft);
    if (!tag) {
      notify.info(t(AUDIENCE_KEYS.toast.typeTag));
      return;
    }
    onSubmit(action, tag);
  };
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setDraft('');
        onOpenChange(next);
      }}
    >
      <ResponsiveDialogContent
        closeLabel={t(AUDIENCE_KEYS.bulk.cancel)}
        data-testid={AUDIENCE_TEST_IDS.bulkTagDialog}
        className="sm:max-w-md"
      >
        <ResponsiveDialogTitle>
          {t(AUDIENCE_KEYS.bulk.tagTitle, { count })}
        </ResponsiveDialogTitle>
        <ResponsiveDialogBody className="flex flex-col gap-3">
          <Input
            value={draft}
            maxLength={TAG_MAX_CHARACTERS}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submit('add_tag');
            }}
            placeholder={t(AUDIENCE_KEYS.bulk.tagPlaceholder)}
            aria-label={t(AUDIENCE_KEYS.bulk.tagLabel)}
            data-testid={AUDIENCE_TEST_IDS.bulkTagInput}
          />
          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {tags.slice(0, QUICK_TAGS).map((tag) => (
                <Button
                  key={tag.tag}
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setDraft(tag.tag)}
                >
                  {tag.tag}
                </Button>
              ))}
            </div>
          ) : null}
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            data-testid={AUDIENCE_TEST_IDS.bulkRemove}
            onClick={() => submit('remove_tag')}
          >
            {t(AUDIENCE_KEYS.bulk.removeTag)}
          </Button>
          <Button
            type="button"
            isLoading={busy}
            data-testid={AUDIENCE_TEST_IDS.bulkAdd}
            onClick={() => submit('add_tag')}
          >
            {t(AUDIENCE_KEYS.bulk.add)}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
