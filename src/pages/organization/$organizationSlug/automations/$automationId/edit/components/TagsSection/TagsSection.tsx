import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { Plus } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { listAccountTags } from '../../edit.api.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { AiButton } from '../AiButton/index.ts';
import { ChipInput, mergeChips } from '../ChipInput/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** The "YOUR TAGS" chips' tints, cycled (the prototype's colourful tag pills). */
const TAG_TONES: readonly Tone[] = [
  'butter',
  'blush',
  'mint',
  'peach',
  'sky',
  'lavender',
];

/** "YOUR TAGS": the account's tags with their counts; one tap adds it here. */
function YourTags({
  tags,
  onAdd,
}: {
  tags: readonly string[];
  onAdd: (tag: string) => void;
}) {
  const { t } = useTranslation(BUILDER_NS);
  const accountId = useChannelAccounts().current?.id ?? null;
  const query = useAppQuery({
    queryKey: ['automations', 'contact-tags', accountId],
    queryFn: () => listAccountTags(accountId ?? ''),
    enabled: accountId !== null,
    notifyOnError: false,
  });
  const picked = new Set(tags);
  const offered = (query.data ?? []).filter((tag) => !picked.has(tag.name));
  if (offered.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-muted-foreground me-1 font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        {t(KEYS.tags.yours)}
      </span>
      {offered.map((tag, index) => (
        <button
          key={tag.name}
          type="button"
          data-slot="pill"
          data-testid={IDS.tagSuggestion(tag.name)}
          aria-label={t(KEYS.tags.add, { tag: tag.name })}
          onClick={() => onAdd(tag.name)}
          className={`${TONE_CLASSES[TAG_TONES[index % TAG_TONES.length] ?? 'butter'].surface} inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.78125rem] font-semibold hover:brightness-95`}
        >
          <Plus aria-hidden className="size-3" />
          {tag.name}
          {tag.count > 0 ? (
            <span className="text-[0.6875rem] opacity-70">{tag.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

/**
 * "Tag them" (automation-builder.md row 11): the switch in the title row, lower-case tags
 * (≤ 20 × 50) with the AI button, "YOUR TAGS" with counts, and the help line under them.
 * Off saves no tags.
 */
export function TagsSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [tags, setTags] = useBuilderField('tags');
  const [open, setOpen] = useState(tags.length > 0);
  const add = (more: readonly string[]) =>
    setTags(mergeChips(tags, more, BUILDER_LIMITS.tags).map((tag) => tag.toLowerCase()));

  const toggle = (
    <Switch
      checked={open}
      onCheckedChange={(next) => {
        setOpen(next);
        if (!next) setTags([]);
      }}
      aria-label={t(KEYS.tags.title)}
      data-testid="builder-tags-switch"
      className="data-[state=checked]:bg-success"
    />
  );
  return (
    <SectionShell
      step="tags"
      title={t(KEYS.tags.title)}
      action={toggle}
      onHover={onHover}
    >
      {open ? (
        <div
          data-slot="card"
          className="bg-card flex flex-col gap-3 rounded-2xl border p-3"
        >
          <ChipInput
            value={tags}
            onChange={setTags}
            lowercase
            label={t(KEYS.tags.title)}
            placeholder={t(KEYS.tags.placeholder)}
            removeLabel={(tag) => t(KEYS.tags.remove, { tag })}
            max={BUILDER_LIMITS.tags}
            maxLength={BUILDER_LIMITS.tag}
            onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
            testId="builder-tags"
            trailing={<AiButton target="tags" onSuggest={add} />}
          />
          <YourTags tags={tags} onAdd={(tag) => add([tag])} />
          <p className="text-muted-foreground text-[0.78125rem]">{t(KEYS.tags.help)}</p>
        </div>
      ) : null}
    </SectionShell>
  );
}
