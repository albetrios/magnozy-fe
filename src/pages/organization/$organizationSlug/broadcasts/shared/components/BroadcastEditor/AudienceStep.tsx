import type { TFunction } from 'i18next';
import { type ReactNode, useId } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Label } from '@/shared/components/ui/label.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Bookmark, Check, SlidersHorizontal, Tag, Users } from '@/shared/icons/index.ts';

import { tagTone } from '../../../../shared/tag-tones.ts';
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
import { EditorStep, EditorStepError } from './EditorStep.tsx';

const KEYS = BROADCASTS_KEYS.editor.audience;

/** The audience values this step edits. */
export type AudienceValues = Pick<
  EditorValues,
  'audience' | 'segmentId' | 'tags' | 'savedConditions' | 'skipInAutomation'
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
      {picking || matched !== null ? (
        <>
          <span className="font-heading text-tone-lavender-foreground text-3xl leading-none font-extrabold">
            {formatNumber(picking ? 0 : (matched ?? 0))}
          </span>
          <span>
            {t(KEYS.countRest, { count: picking ? 0 : (matched ?? 0), handle })}
            {picking ? ` ${countLine(t, values, count, handle, formatNumber)}` : null}
          </span>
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

/** A picked or unpicked chip (a tag) — a checkbox in its tone's pill, ringed when picked. */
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
        title={`${tag.tag} · ${formatNumber(tag.contact_count)}`}
        className={cn(
          'text-caption flex h-7 max-w-44 cursor-pointer items-center gap-1.5 rounded-full px-2.5 font-semibold transition-shadow duration-150',
          TONE_CLASSES[tagTone(tag)].surface,
          'peer-focus-visible:outline-ring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
          picked && 'ring-foreground ring-[1.5px] ring-inset',
        )}
      >
        {picked ? <Check aria-hidden className="size-3.5 flex-none" /> : null}
        <span className="truncate">{tag.tag}</span>
        <span className="font-mono text-[0.65625rem] font-medium opacity-80">
          {formatNumber(tag.contact_count)}
        </span>
      </Label>
    </div>
  );
}

/** A bordered picker panel under the choices, headed by a mono caps label. */
function PickerPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset
      data-slot="picker-panel"
      className="border-border bg-card flex flex-col rounded-2xl border-[1.5px] p-3"
    >
      <legend className="sr-only">{label}</legend>
      <p
        aria-hidden
        className="text-muted-foreground font-mono text-[0.65625rem] font-medium tracking-[0.08em] uppercase"
      >
        {label}
      </p>
      <div className="mt-2">{children}</div>
    </fieldset>
  );
}

/** One saved segment: a full-width radio row with its people count. */
function SegmentRow({
  segment,
  count,
  picked,
  onPick,
}: {
  segment: Segment;
  count: number | null;
  picked: boolean;
  onPick: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const id = useId();
  return (
    <div className="relative flex">
      <input
        id={id}
        type="radio"
        name="broadcast-segment"
        checked={picked}
        onChange={onPick}
        data-testid={editorAudienceItemTestId('segment', segment.id)}
        className="peer sr-only"
      />
      <Label
        htmlFor={id}
        className={cn(
          'border-border bg-card flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md border-[1.5px] px-3 py-2 transition-colors duration-150',
          'peer-focus-visible:outline-ring peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
          picked && 'border-ring bg-tone-lavender/45',
        )}
      >
        <span className="min-w-0 flex-1 text-sm font-bold [overflow-wrap:anywhere]">
          {segment.name}
        </span>
        <span className="text-muted-foreground font-mono text-xs whitespace-nowrap">
          {count === null
            ? '…'
            : t(KEYS.wholePeople, { count, formattedCount: formatNumber(count) })}
        </span>
      </Label>
    </div>
  );
}

/**
 * Step 1 "Who gets it" (broadcast-editor.md): the whole audience, a saved
 * segment, or contacts with any of the picked tags — plus, on a broadcast whose
 * stored audience none of those draws, that saved audience as it is (#66); the
 * live count; and the mid-automation switch (on by default).
 */
export function AudienceStep({
  values,
  onChange,
  tags,
  segments,
  segmentCounts,
  wholeCount,
  savedCount,
  count,
  handle,
  error,
}: {
  values: AudienceValues;
  onChange: (next: Partial<AudienceValues>) => void;
  tags: readonly ContactTag[];
  segments: readonly Segment[];
  /** Each segment's people, in the segments' order (`null` while counting). */
  segmentCounts: readonly (number | null)[];
  /** The whole audience's people (`null` while counting). */
  wholeCount: number | null;
  /** The saved audience's people (`null` while counting, or when there is none). */
  savedCount: number | null;
  count: AudienceCount | undefined;
  handle: string;
  error: string | null;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const pickedIndex = segments.findIndex((segment) => segment.id === values.segmentId);
  const pickedSegment = segments[pickedIndex];
  const pickedCount = segmentCounts[pickedIndex] ?? null;
  let pickedSegmentHint: string | null = pickedSegment?.name ?? null;
  if (pickedSegment && pickedCount !== null) {
    pickedSegmentHint = `${pickedSegment.name} · ${t(KEYS.wholePeople, { count: pickedCount, formattedCount: formatNumber(pickedCount) })}`;
  }
  const toggleTag = (tag: string) =>
    onChange({
      tags: values.tags.includes(tag)
        ? values.tags.filter((picked) => picked !== tag)
        : [...values.tags, tag],
    });

  return (
    <EditorStep
      id="broadcast-audience"
      node="start"
      icon={Users}
      title={t(KEYS.title)}
      description={t(KEYS.desc)}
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
              wholeCount === null
                ? handle
                : t(KEYS.wholePeople, {
                    count: wholeCount,
                    formattedCount: formatNumber(wholeCount),
                  }),
            icon: Users,
            testId: editorChoiceTestId('audience', 'whole'),
          },
          {
            value: 'segment',
            label: t(KEYS.segment),
            hint: pickedSegmentHint ?? t(KEYS.segmentHint),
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
          ...(values.savedConditions === null
            ? []
            : [
                {
                  value: 'saved' as const,
                  label: t(BROADCASTS_KEYS.card.someAudience),
                  hint:
                    savedCount === null
                      ? handle
                      : t(KEYS.wholePeople, {
                          count: savedCount,
                          formattedCount: formatNumber(savedCount),
                        }),
                  icon: Bookmark,
                  tone: 'butter' as const,
                  testId: editorChoiceTestId('audience', 'saved'),
                },
              ]),
        ]}
      />
      {values.audience === 'tags' ? (
        <PickerPanel label={t(KEYS.tagsLabel)}>
          {tags.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t(KEYS.noTags)}</p>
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
        </PickerPanel>
      ) : null}
      {values.audience === 'segment' ? (
        <PickerPanel label={t(KEYS.segmentsLabel)}>
          {segments.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t(KEYS.noSegments)}</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {segments.map((segment, index) => (
                <SegmentRow
                  key={segment.id}
                  segment={segment}
                  count={segmentCounts[index] ?? null}
                  picked={values.segmentId === segment.id}
                  onPick={() => onChange({ segmentId: segment.id })}
                />
              ))}
            </div>
          )}
        </PickerPanel>
      ) : null}
      <CountBanner values={values} count={count} handle={handle} />
      {/* The design puts the step's error under the count panel. */}
      <EditorStepError error={error} />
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
