import type { TFunction } from 'i18next';

import { BROADCASTS_KEYS } from '../../../broadcasts.constants.ts';
import { type EditorErrors, missingParts } from '../../broadcast-editor-model.ts';
import { hasStarted, isOnSchedule } from '../../broadcast-status.ts';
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

/** The footer hint when nothing is wrong (› Footer hint). */
export function footerHint({
  t,
  named,
  original,
  count,
  formatNumber,
}: {
  t: TFunction;
  named: boolean;
  /** The broadcast being edited as last read — it may have started or been cancelled; `null` for a new one. */
  original: Broadcast | null;
  count: AudienceCount | undefined;
  formatNumber: (value: number) => string;
}): string {
  if (original && hasStarted(original.status)) {
    const { sent, matched } = original.numbers;
    // The first seconds: its people are still being gathered, so there is no number to say.
    if (matched === 0) return t(KEYS.footer.hintStartedCounting);
    return t(KEYS.footer.hintStarted, {
      sent: formatNumber(sent),
      count: matched,
      formattedCount: formatNumber(matched),
    });
  }
  if (original?.status === 'cancelled') return t(KEYS.footer.hintCancelled);
  if (original && isOnSchedule(original.status)) return t(KEYS.footer.hintScheduled);
  if (!named) return t(KEYS.footer.hintUnnamed);
  const matched = count?.matched ?? null;
  if (matched === null) return t(KEYS.footer.hintDraftUnknown);
  return t(KEYS.footer.hintDraft, {
    count: matched,
    formattedCount: formatNumber(matched),
  });
}
