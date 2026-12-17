import type { UseFormRegisterReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import {
  BottomSheetHeader,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Eye, Megaphone, Pencil, X } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import { BROADCAST_NAME_MAX_CHARACTERS } from '../../broadcasts-contracts.ts';

const KEYS = BROADCASTS_KEYS.editor;

/** Edit or Preview on phones (the preview pane sits beside the form wider). */
export type EditorMode = 'edit' | 'preview';

/** The phone's Edit / Preview switch. */
export function EditorModeSwitch({
  mode,
  onChange,
}: {
  mode: EditorMode;
  onChange: (next: EditorMode) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const options = [
    { value: 'edit' as const, label: t(KEYS.edit), icon: Pencil },
    { value: 'preview' as const, label: t(KEYS.preview), icon: Eye },
  ];
  return (
    <fieldset
      aria-label={t(KEYS.mode)}
      data-testid={BROADCASTS_TEST_IDS.editorMode}
      className="bg-muted mx-4 mt-3 grid min-w-0 grid-cols-2 gap-1 rounded-lg border p-1 md:hidden"
    >
      {options.map(({ value, label, icon: Icon }) => (
        <Button
          key={value}
          type="button"
          variant={mode === value ? 'outline' : 'ghost'}
          aria-pressed={mode === value}
          onClick={() => onChange(value)}
          className={cn(
            'min-h-11 rounded-md border border-transparent font-bold',
            mode === value ? 'bg-background border-foreground' : 'text-muted-foreground',
          )}
        >
          <Icon aria-hidden />
          {label}
        </Button>
      ))}
    </fieldset>
  );
}

/**
 * The editor's header (broadcast-editor.md › Header): the megaphone sticker,
 * the inline name field (the sheet's title for assistive technology) and
 * Close; the name's error shows under it.
 */
export function EditorHeader({
  name,
  nameField,
  nameError,
  onClose,
}: {
  name: string;
  nameField: UseFormRegisterReturn<'name'>;
  nameError: string | null;
  onClose: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  return (
    <BottomSheetHeader className="border-border items-start border-b md:px-6">
      <span
        aria-hidden="true"
        className={cn(
          // Phones show the name alone (broadcast-editor.md › Mobile).
          'grid size-12 flex-none -rotate-5 place-items-center rounded-lg max-md:hidden',
          TONE_CLASSES.mint.surface,
        )}
      >
        <Megaphone className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <BottomSheetTitle className="sr-only">{name || t(KEYS.aria)}</BottomSheetTitle>
        <input
          {...nameField}
          type="text"
          placeholder={t(KEYS.namePlaceholder)}
          aria-label={t(KEYS.nameLabel)}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? 'broadcast-name-error' : undefined}
          maxLength={BROADCAST_NAME_MAX_CHARACTERS}
          data-testid={BROADCASTS_TEST_IDS.editorName}
          data-slot="inline-name"
          className={cn(
            'font-heading placeholder:text-muted-foreground/70 md:hover:bg-muted min-h-11 w-full rounded-xl border-[1.5px] border-transparent bg-transparent px-2 text-lg leading-tight font-extrabold tracking-tight outline-none md:rounded-sm md:text-[1.375rem]',
            'focus-visible:border-brand',
            // Desktop (prototype): a 10px-radius box; focused, the deep-purple border on
            // the card and the D174 ring. `focus:`, not `focus-visible:` — a failed Send
            // moves focus here from a click, and the ring must show then too.
            'md:focus:border-ring md:focus:bg-card md:focus:outline-ring md:focus:outline-2 md:focus:outline-offset-2 md:focus:outline-solid',
            nameError && 'border-destructive',
          )}
        />
        {nameError ? (
          <p
            id="broadcast-name-error"
            role="alert"
            className="text-destructive text-caption font-semibold"
          >
            {nameError}
          </p>
        ) : null}
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        aria-label={t(KEYS.close)}
        data-testid={BROADCASTS_TEST_IDS.editorClose}
        onClick={onClose}
        className="rounded-md"
      >
        <X aria-hidden />
      </Button>
    </BottomSheetHeader>
  );
}
