import type { TFunction } from 'i18next';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Label } from '@/shared/components/ui/label.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Check, SlidersHorizontal, Tag, Users } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
  editorAudienceItemTestId,
  editorChoiceTestId,
} from '../../../broadcasts.constants.ts';
import type { AudienceChoice, EditorValues } from '../../broadcast-editor-model.ts';
import type { AudienceCount, ContactTag, Segment } from '../../broadcasts-contracts.ts';
import { ChoiceCards } from './ChoiceCards.tsx';
import { EditorStep } from './EditorStep.tsx';

const KEYS = BROADCASTS_KEYS.editor.audience;

/** The audience values this step edits. */
export type AudienceValues = Pick<
  EditorValues,
  'audience' | 'segmentId' | 'tags' | 'skipInAutomation'
>;

/** The banner under the choices: who the audience holds, or what to pick. */
function countLine(
  t: TFunction,
  values: AudienceValues,
  count: AudienceCount | undefined,
  handle: string,
  formatNumber: (value: number) => string,
): string {
  if (values.audience === 'tags' && values.tags.length === 0) return t(KEYS.pickTag);
  if (values.audience === 'segment' && values.segmentId === '')
    return t(KEYS.pickSegment);
  if (!count || count.is_counting || count.matched === null) return t(KEYS.counting);
  if (count.matched === 0) return t(KEYS.nobody);
  return t(KEYS.count, {
    count: count.matched,
    formattedCount: formatNumber(count.matched),
    handle,
  });
}

/** The count banner: the number big, then the rest (broadcast-editor.md › aud.count). */
function CountBanner({
  values,
  count,
  handle,
}: {
  values: AudienceValues;
  count: AudienceCount | undefined;
  handle: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const matched = count && !count.is_counting ? count.matched : null;
  const picking =
    (values.audience === 'tags' && values.tags.length === 0) ||
    (values.audience === 'segment' && values.segmentId === '');
  return (
    <p
      aria-live="polite"
      data-testid={BROADCASTS_TEST_IDS.audienceCount}
      className="bg-tone-lavender/45 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium"
    >
      {!picking && matched !== null && matched > 0 ? (
        <>
          <span className="font-heading text-tone-lavender-foreground text-3xl leading-none font-extrabold">
            {formatNumber(matched)}
          </span>
          <span>{t(KEYS.countRest, { count: matched, handle })}</span>
        </>
      ) : (
        countLine(t, values, count, handle, formatNumber)
      )}
    </p>
  );
}

/** The sub-line under "Skip people in the middle of an automation". */
function skipLine(
  t: TFunction,
  count: AudienceCount | undefined,
  skip: boolean,
  formatNumber: (value: number) => string,
): string {
  const inside = count?.skipped_in_automation ?? null;
  if (!inside) return t(KEYS.skipNone);
  const line = t(KEYS.skipSome, { count: inside, formattedCount: formatNumber(inside) });
  return skip ? `${line} ${t(KEYS.skipLeftOut)}` : line;
}

/** A picked or unpicked chip (a tag) — a checkbox in a pill. */
function TagChip({
  tag,
  picked,
  onToggle,
}: {
  tag: ContactTag;
  picked: boolean;
  onToggle: () => void;
}) {
  const { formatNumber } = useLocaleFormat();
  const id = useId();
  return (
    <div className="relative flex">
      <input
        id={id}
        type="checkbox"
        checked={picked}
        onChange={onToggle}
        data-testid={editorAudienceItemTestId('tag', tag.tag)}
        className="peer sr-only"
      />
      <Label
        htmlFor={id}
        data-slot="pill"
        className={cn(
          'border-border flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 font-normal transition-colors duration-150',
          'peer-focus-visible:border-foreground',
          picked && 'border-foreground bg-foreground text-background',
        )}
      >
        {picked ? <Check aria-hidden className="size-3.5" /> : null}
        {tag.tag}
        <span className="font-mono text-xs opacity-70">
          {formatNumber(tag.contact_count)}
        </span>
      </Label>
    </div>
  );
}

/**
 * Step 1 "Who gets it" (broadcast-editor.md): the whole audience, a saved
 * segment, or contacts with any of the picked tags; the live count; and the
 * mid-automation switch (on by default).
 */
export function AudienceStep({
  values,
  onChange,
  tags,
  segments,
  count,
  handle,
  error,
}: {
  values: AudienceValues;
  onChange: (next: Partial<AudienceValues>) => void;
  tags: readonly ContactTag[];
  segments: readonly Segment[];
  count: AudienceCount | undefined;
  handle: string;
  error: string | null;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const toggleTag = (tag: string) =>
    onChange({
      tags: values.tags.includes(tag)
        ? values.tags.filter((picked) => picked !== tag)
        : [...values.tags, tag],
    });

  return (
    <EditorStep
      id="broadcast-audience"
      icon={Users}
      title={t(KEYS.title)}
      description={t(KEYS.desc)}
      error={error}
    >
      <ChoiceCards<AudienceChoice>
        name="broadcast-audience"
        label={t(KEYS.title)}
        value={values.audience}
        onChange={(audience) => onChange({ audience })}
        choices={[
          {
            value: 'whole',
            label: t(KEYS.whole),
            // "9 people" once the whole audience is counted, else the account.
            hint:
              values.audience === 'whole' && typeof count?.matched === 'number'
                ? t(KEYS.wholePeople, {
                    count: count.matched,
                    formattedCount: formatNumber(count.matched),
                  })
                : handle,
            icon: Users,
            testId: editorChoiceTestId('audience', 'whole'),
          },
          {
            value: 'segment',
            label: t(KEYS.segment),
            hint: t(KEYS.segmentHint),
            icon: SlidersHorizontal,
            tone: 'mint',
            testId: editorChoiceTestId('audience', 'segment'),
          },
          {
            value: 'tags',
            label: t(KEYS.tags),
            hint: t(KEYS.tagsHint),
            icon: Tag,
            tone: 'sky',
            testId: editorChoiceTestId('audience', 'tags'),
          },
        ]}
      />
      {values.audience === 'tags' ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-caption text-muted-foreground pb-2 font-semibold">
            {t(KEYS.tagsLabel)}
          </legend>
          {tags.length === 0 ? (
            <p className="text-caption text-muted-foreground">{t(KEYS.noTags)}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <TagChip
                  key={tag.tag}
                  tag={tag}
                  picked={values.tags.includes(tag.tag)}
                  onToggle={() => toggleTag(tag.tag)}
                />
              ))}
            </div>
          )}
        </fieldset>
      ) : null}
      {values.audience === 'segment' ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-caption text-muted-foreground pb-2 font-semibold">
            {t(KEYS.segmentsLabel)}
          </legend>
          {segments.length === 0 ? (
            <p className="text-caption text-muted-foreground">{t(KEYS.noSegments)}</p>
          ) : (
            <ChoiceCards<string>
              name="broadcast-segment"
              label={t(KEYS.segmentsLabel)}
              value={values.segmentId}
              onChange={(segmentId) => onChange({ segmentId })}
              choices={segments.map((segment) => ({
                value: segment.id,
                label: segment.name,
                hint: '',
                icon: SlidersHorizontal,
                testId: editorAudienceItemTestId('segment', segment.id),
              }))}
            />
          )}
        </fieldset>
      ) : null}
      <CountBanner values={values} count={count} handle={handle} />
      <div className="border-border flex items-center gap-3 rounded-lg border p-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Label htmlFor="broadcast-skip">{t(KEYS.skip)}</Label>
          <p id="broadcast-skip-hint" className="text-caption text-muted-foreground">
            {skipLine(t, count, values.skipInAutomation, formatNumber)}
          </p>
        </div>
        <Switch
          id="broadcast-skip"
          checked={values.skipInAutomation}
          onCheckedChange={(skipInAutomation) => onChange({ skipInAutomation })}
          data-testid={BROADCASTS_TEST_IDS.skipInAutomation}
          aria-describedby="broadcast-skip-hint"
        />
      </div>
    </EditorStep>
  );
}
