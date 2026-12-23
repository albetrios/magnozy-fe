import {
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils.ts';
import { X } from '@/shared/icons/index.ts';

import { addChip, addWords } from './chip-input.model.ts';

/** A keydown this soon after a composition ended, with no keyup between, is the press that ended it. */
const SAME_PRESS_MILLISECONDS = 500;

/**
 * Whether this is Safari's engine, every iPhone browser included: only it has `GestureEvent`.
 * Elsewhere `isComposing` tells, and a plain Enter right after a composition is a real one
 * (Chrome with Korean, Android keyboards).
 */
const isWebKit = () => 'GestureEvent' in globalThis;

/**
 * Props for the builder's chip input (keywords, tags): the chips, change handler, labels
 * and limits.
 */
export interface ChipInputProps {
  value: readonly string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  /** The input's accessible name. */
  label: string;
  /** "Remove {chip}" for each chip's × button. */
  removeLabel: (chip: string) => string;
  max: number;
  maxLength: number;
  /** Called instead of adding when the list is full. */
  onLimit?: () => void;
  /** Called instead of adding a chip already there (case-blind). */
  onDuplicate?: () => void;
  /**
   * Commas and pasted lines part the draft into chips (trigger words, #18). `maxLength` then
   * counts per word, not for the box; a word over it stays in the box.
   */
  splitWords?: boolean;
  /** Called when a word is over `maxLength` (`splitWords` only). */
  onTooLong?: () => void;
  /** Lower-case each chip (tags). */
  lowercase?: boolean;
  /** Chip tint classes. */
  chipClassName?: string;
  disabled?: boolean;
  testId?: string;
  /** The key hint at the input's end (the prototype's "Enter" cap). */
  enterHint?: string;
  /** A control at the very end — the section's AI button. */
  trailing?: ReactNode;
  /** No frame of its own: the section's card draws it (keywords). */
  bare?: boolean;
}

/**
 * A chip list with its input (keywords, reply lines, wordings, tags): Enter or blur adds the
 * draft, Backspace in an empty input removes the last chip, each chip has a × button.
 */
export function ChipInput(props: ChipInputProps) {
  const { value, onChange, max, maxLength, lowercase, splitWords } = props;
  const [draft, setDraft] = useState('');
  const inputId = useId();
  const compositionEndedAt = useRef<number | null>(null);

  const commitWords = () => {
    const { next, left, refused } = addWords(value, draft, { max, maxLength });
    if (next.length > value.length) onChange(next);
    setDraft(left);
    if (refused === 'tooLong') props.onTooLong?.();
    if (refused === 'limit') props.onLimit?.();
    if (refused === 'duplicate') props.onDuplicate?.();
  };

  const commit = () => {
    if (splitWords) {
      commitWords();
      return;
    }
    const result = addChip(value, draft, { max, lowercase });
    if ('next' in result) {
      onChange(result.next);
      setDraft('');
      return;
    }
    if (result.refused === 'duplicate') props.onDuplicate?.();
    if (result.refused === 'limit') props.onLimit?.();
    if (result.refused !== 'limit') setDraft('');
  };

  /**
   * Safari ends the composition just before the keydown of the same press (`isComposing` is
   * already false there). The press's keyup, or the time limit after a click, forgets it.
   */
  const endedComposition = (event: KeyboardEvent<HTMLInputElement>) => {
    const endedAt = compositionEndedAt.current;
    compositionEndedAt.current = null;
    return endedAt !== null && event.timeStamp - endedAt < SAME_PRESS_MILLISECONDS;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter that ends an IME composition picks its word, it does not add the chip.
    if (event.nativeEvent.isComposing || endedComposition(event)) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      commit();
    } else if (event.key === 'Backspace' && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  // A one-line box drops pasted line ends and joins the words: put commas there first.
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text');
    if (!splitWords || !/[\r\n]/.test(pasted)) return;
    event.preventDefault();
    const { selectionStart, selectionEnd } = event.currentTarget;
    const before = draft.slice(0, selectionStart ?? draft.length);
    const after = draft.slice(selectionEnd ?? draft.length);
    setDraft(before + pasted.trim().replaceAll(/[\r\n]+/g, ', ') + after);
  };

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-1.5',
        // The prototype's tag box (`data-fw-tagbox`): 1px line, 12px corners, 40px tall.
        props.bare ? 'p-0' : 'bg-card min-h-10 gap-1 rounded-md border px-1 py-0.75',
      )}
    >
      {value.map((chip) => (
        <span
          key={chip}
          className={cn(
            'bg-muted inline-flex max-w-full items-center gap-1 rounded-lg rounded-es-xs py-0.5 ps-2.5 pe-0.5 text-[0.8125rem] font-semibold',
            props.chipClassName,
          )}
        >
          <span className="truncate">{chip}</span>
          <button
            type="button"
            aria-label={props.removeLabel(chip)}
            disabled={props.disabled}
            onClick={() => onChange(value.filter((item) => item !== chip))}
            data-slot="icon-button"
            className="hover:bg-foreground/12 flex size-5 items-center justify-center rounded-full"
          >
            <X aria-hidden className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={inputId}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onCompositionEnd={(event) => {
          if (isWebKit()) compositionEndedAt.current = event.timeStamp;
        }}
        onKeyUp={() => {
          compositionEndedAt.current = null;
        }}
        onPaste={onPaste}
        onBlur={() => draft.trim() && commit()}
        placeholder={props.placeholder}
        aria-label={props.label}
        maxLength={splitWords ? undefined : maxLength}
        disabled={props.disabled}
        data-testid={props.testId}
        data-slot="input"
        className="min-w-40 flex-1 bg-transparent px-1.5 py-1 text-sm outline-none"
      />
      {props.enterHint ? (
        <kbd
          aria-hidden
          // The prototype's key cap: a thicker bottom edge.
          className="text-muted-foreground me-1 rounded-xs border border-b-[2.5px] px-2 font-mono text-[0.625rem] leading-4.5 whitespace-nowrap"
        >
          {props.enterHint}
        </kbd>
      ) : null}
      {props.trailing}
    </div>
  );
}
