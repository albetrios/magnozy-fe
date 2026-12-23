import type { TFunction } from 'i18next';

import { BROADCASTS_KEYS } from '../../../broadcasts.constants.ts';
import { type EditorErrors, missingParts } from '../../broadcast-editor-model.ts';
import { hasStarted, isEditable, isOnSchedule } from '../../broadcast-status.ts';
import type { AudienceCount, Broadcast } from '../../broadcasts-contracts.ts';

const KEYS = BROADCASTS_KEYS.editor;

/** The message of each error, in the order the form reads them. */
export function errorMessages(t: TFunction, errors: EditorErrors): string[] {
  const messages: string[] = [];
  if (errors.name) messages.push(t(KEYS.errors.name));
  if (errors.audience) messages.push(t(KEYS.errors[errors.audience]));
  if (errors.message) messages.push(t(KEYS.errors[errors.message]));
  if (errors.messageLength) messages.push(t(KEYS.errors.tooLong));
  if (errors.link) messages.push(t(KEYS.errors.link));
  if (errors.when) messages.push(t(KEYS.errors[errors.when]));
  return messages;
}

/** "Fill in a name, who gets it … first" — only the parts still missing. */
export function missingTooltip(t: TFunction, errors: EditorErrors): string {
  const parts = missingParts(errors).map((part) => t(KEYS.footer.parts[part]));
  return t(KEYS.footer.missing, { parts: parts.join(', ') });
}

/** Where the edited broadcast stands while its editor is open. */
interface EditorStanding {
  /** The broadcast being edited as last read — it may have started or been cancelled; `null` for a new one. */
  original: Broadcast | null;
  /** The editor opened on a draft: one on the schedule now was put there by someone else. */
  openedAsDraft?: boolean;
  /** The last send's answer was lost: the row on screen may be that very send. */
  isUnanswered?: boolean;
}

/**
 * Whether Send is offered: not once the broadcast started, was cancelled, or was a draft someone
 * else scheduled. The person's own send whose answer was lost can look like each of these, so Send
 * stays then: it settles that one first.
 */
export function canSendOf({
  original,
  openedAsDraft = false,
  isUnanswered = false,
}: EditorStanding): boolean {
  if (isUnanswered || original === null) return true;
  return openedAsDraft ? original.status === 'draft' : isEditable(original.status);
}

/** Where the broadcast stands, when that is the news; else `null`. */
function standingHint(
  t: TFunction,
  { original, openedAsDraft = false, isUnanswered = false }: EditorStanding,
  formatNumber: (value: number) => string,
): string | null {
  if (isUnanswered) return t(KEYS.footer.hintUnanswered);
  if (original === null) return null;
  if (hasStarted(original.status)) {
    const { sent, matched } = original.numbers;
    // The first seconds: its people are still being gathered, so there is no number to say.
    if (matched === 0) return t(KEYS.footer.hintStartedCounting);
    return t(KEYS.footer.hintStarted, {
      sent: formatNumber(sent),
      count: matched,
      formattedCount: formatNumber(matched),
    });
  }
  if (original.status === 'cancelled') return t(KEYS.footer.hintCancelled);
  if (!isOnSchedule(original.status)) return null;
  return t(
    openedAsDraft ? KEYS.footer.hintScheduledMeanwhile : KEYS.footer.hintScheduled,
  );
}

/** The footer hint when nothing is wrong (› Footer hint). */
export function footerHint({
  t,
  named,
  count,
  formatNumber,
  ...standing
}: EditorStanding & {
  t: TFunction;
  named: boolean;
  count: AudienceCount | undefined;
  formatNumber: (value: number) => string;
}): string {
  const news = standingHint(t, standing, formatNumber);
  if (news !== null) return news;
  if (!named) return t(KEYS.footer.hintUnnamed);
  const matched = count?.matched ?? null;
  if (matched === null) return t(KEYS.footer.hintDraftUnknown);
  return t(KEYS.footer.hintDraft, {
    count: matched,
    formattedCount: formatNumber(matched),
  });
}
