import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/** The confirm's chrome lives in `common`: any surface can raise one. */
export const CONFIRM_NS = I18N_NAMESPACES.common;

/** Key paths of the plain confirm's copy; the title stays the caller's ("Delete this contact?"). */
export const CONFIRM_KEYS = {
  accept: 'confirm.accept',
  cancel: 'confirm.cancel',
  fallbackDescription: 'confirm.fallbackDescription',
} as const;

/** The pastel of a confirm's icon tile (the design's sticker, H:2920). */
export type ConfirmIconTone = 'lavender' | 'blush' | 'mint' | 'butter' | 'sky';

/** The icon tile's classes per tone — the same pastels as the settings stickers. */
export const CONFIRM_ICON_TONE_CLASS: Readonly<Record<ConfirmIconTone, string>> = {
  lavender: 'bg-tone-lavender text-tone-lavender-foreground',
  blush: 'bg-tone-blush text-tone-blush-foreground',
  mint: 'bg-tone-mint text-tone-mint-foreground',
  butter: 'bg-tone-butter text-tone-butter-foreground',
  sky: 'bg-tone-sky text-tone-sky-foreground',
};

/** The confirm's frame: the end panel from `md`, the bottom sheet below. */
export type ConfirmLayout = 'panel' | 'sheet';

/**
 * The action buttons per frame (prototype H:2928–2930): equal-width 44px
 * buttons filling the dialog's row, 14px bold; the phone sheet's 48px ones
 * share the row (or stack full width, see `ConfirmPanel`'s `stacked`).
 */
export const CONFIRM_BUTTON_CLASS: Readonly<Record<ConfirmLayout, string>> = {
  panel: 'h-11 min-w-0 flex-[1_1_8.75rem] rounded-md px-4 text-sm font-bold',
  sheet:
    'min-h-12 h-auto min-w-0 flex-1 rounded-lg px-3 py-1.5 text-[0.9375rem] leading-tight font-bold whitespace-normal',
};

/** Test ids of the confirm — the plain and the reason confirm share the first three. */
export const CONFIRM_TEST_IDS = {
  dialog: 'confirm-dialog',
  cancel: 'confirm-cancel',
  accept: 'confirm-accept',
  icon: 'confirm-icon',
  record: 'confirm-record',
  note: 'confirm-note',
  noteError: 'confirm-note-error',
  reasonError: 'confirm-reasons-error',
  hint: 'confirm-hint',
} as const;

/** One reason chip's test id: `confirm-reason-<value>`, kebab-cased (`not_needed` → `not-needed`). */
export function confirmReasonTestId(value: string): string {
  return `confirm-reason-${value.replaceAll('_', '-')}`;
}
