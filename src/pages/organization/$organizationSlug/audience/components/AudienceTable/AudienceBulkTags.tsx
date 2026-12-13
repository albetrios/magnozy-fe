import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { FLOATING_BULK_FIELD_CLASS } from '@/shared/components/DataTableBulkBar/index.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';

import { toneOfTag } from '../../../shared/tag-tones.ts';
import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';
import type { ContactTag } from '../../shared/audience-contracts.ts';

/**
 * The floating bulk card's own controls (audience.md › Selection, prototype
 * `[data-fw-ctbulk]`): the "Tag, e.g. vip" field that Add tag / Remove tag
 * apply, then the most used tags as one-tap adds — each a chip in its tag's
 * colour with its count.
 */
export function AudienceBulkTags({
  typed,
  onTypedChange,
  onSubmitTyped,
  quickTags,
  tagTones,
  onQuickTag,
}: {
  typed: string;
  onTypedChange: (value: string) => void;
  /** Enter in the field: add the typed tag. */
  onSubmitTyped: () => void;
  quickTags: readonly ContactTag[];
  tagTones: ReadonlyMap<string, Tone>;
  onQuickTag: (tag: string) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatNumber } = useLocaleFormat();
  return (
    <>
      <Input
        value={typed}
        onChange={(event) => onTypedChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          onSubmitTyped();
        }}
        placeholder={t(AUDIENCE_KEYS.bulk.tagPlaceholder)}
        aria-label={t(AUDIENCE_KEYS.bulk.tagLabel)}
        maxLength={50}
        data-testid={AUDIENCE_TEST_IDS.bulkBarTagInput}
        className={FLOATING_BULK_FIELD_CLASS}
      />
      {quickTags.map((tag) => (
        <button
          key={tag.tag}
          type="button"
          data-slot="pill"
          data-testid={`${AUDIENCE_TEST_IDS.bulkQuickTag}-${tag.tag}`}
          aria-label={t(AUDIENCE_KEYS.bulk.quickTagLabel, { tag: tag.tag })}
          onClick={() => onQuickTag(tag.tag)}
          className={cn(
            'focus-visible:outline-primary-foreground inline-flex h-6 max-w-36 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2',
            TONE_CLASSES[toneOfTag(tagTones, tag.tag)].surface,
          )}
        >
          <span className="truncate">{tag.tag}</span>
          <span className="font-mono text-[0.6875rem] opacity-75">
            {formatNumber(tag.contact_count)}
          </span>
        </button>
      ))}
    </>
  );
}
