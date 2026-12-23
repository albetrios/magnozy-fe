import type { TFunction } from 'i18next';

import { BROADCASTS_KEYS } from '../../../broadcasts.constants.ts';
import { type EditorValues, scheduledAt } from '../../broadcast-editor-model.ts';
import type { AudienceCount, Segment } from '../../broadcasts-contracts.ts';

const KEYS = BROADCASTS_KEYS.editor.summary;

/** The formatters the summary uses. */
export interface SummaryFormat {
  number: (value: number) => string;
  /** `12 Dec 2026, 10:00`. */
  dateTime: (at: Date) => string;
  /** The zone `dateTime` shows, and the picked date and time are read in. */
  timeZone: string;
}

/** "{N} people", or "counting…" while the count runs. */
export function peopleOf(
  t: TFunction,
  count: AudienceCount | undefined,
  format: SummaryFormat,
): string {
  const matched = count?.matched ?? null;
  if (matched === null) return t(KEYS.peopleUnknown);
  return t(KEYS.people, { count: matched, formattedCount: format.number(matched) });
}

/** The summary's "To" row (broadcast-editor.md › Values). */
export function toLine(
  t: TFunction,
  values: EditorValues,
  segments: readonly Segment[],
  people: string,
): string {
  if (values.audience === 'tags') {
    return values.tags.length === 0
      ? t(KEYS.toNoTags)
      : t(KEYS.toTags, { tags: values.tags.join(', '), people });
  }
  if (values.audience === 'segment') {
    const segment = segments.find((row) => row.id === values.segmentId);
    return segment
      ? t(KEYS.toSegment, { name: segment.name, people })
      : t(KEYS.toNoSegment);
  }
  if (values.audience === 'saved') return t(KEYS.toSaved, { people });
  return t(KEYS.toWhole, { people });
}

/** The summary's "When" row. */
export function whenLine(
  t: TFunction,
  values: EditorValues,
  format: SummaryFormat,
): string {
  if (values.timing === 'open') return t(KEYS.whenOpen, { count: values.days });
  if (values.timing === 'scheduled') {
    const at = scheduledAt(values, format.timeZone);
    return at ? format.dateTime(at) : t(KEYS.whenPick);
  }
  return t(KEYS.whenNow);
}

/**
 * How many counted people are outside the 24-hour window: in the audience, but not reachable
 * now. A send now or at a set time queues only open chats, so they won't get it (#67); "When
 * their chat opens" waits for them instead. 0 while the count is unknown.
 */
export function outsideOf(count: AudienceCount | undefined): number {
  const matched = count?.matched ?? 0;
  return Math.max(0, matched - (count?.can_receive_now ?? matched));
}

/**
 * How many people a send now or at a set time skips because they are in an automation. The
 * server counts them inside `can_receive_now`, so they are never also in `outsideOf`. 0 while
 * the switch is off, for "When their chat opens", or while the count is unknown.
 */
export function skippedInAutomationOf(
  values: EditorValues,
  count: AudienceCount | undefined,
): number {
  if (!values.skipInAutomation || values.timing === 'open') return 0;
  return count?.skipped_in_automation ?? 0;
}

/** The notes under the summary: the 24-hour window, recent broadcasts, automations. */
export function notesOf(
  t: TFunction,
  values: EditorValues,
  count: AudienceCount | undefined,
  format: SummaryFormat,
): string[] {
  const notes: string[] = [];
  const matched = count?.matched ?? null;
  const open = count?.can_receive_now ?? null;
  if (values.timing === 'open' && matched !== null) {
    notes.push(
      t(KEYS.openNote, {
        count: matched,
        formattedCount: format.number(matched),
        days: values.days,
      }),
    );
  } else if (matched !== null && open !== null) {
    const outside = outsideOf(count);
    notes.push(
      outside === 0
        ? t(KEYS.allInside)
        : t(KEYS.outside, { count: outside, formattedCount: format.number(outside) }),
    );
  }
  notes.push(t(KEYS.recent));
  const inside = count?.skipped_in_automation ?? 0;
  if (inside === 0) notes.push(t(KEYS.noAutomation));
  else {
    const key = values.skipInAutomation ? KEYS.inAutomation : KEYS.inAutomationKept;
    notes.push(t(key, { count: inside, formattedCount: format.number(inside) }));
  }
  return notes;
}
