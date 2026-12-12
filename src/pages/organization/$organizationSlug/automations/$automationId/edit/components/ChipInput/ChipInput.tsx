import { type KeyboardEvent, useId, useState } from 'react';

import { cn } from '@/lib/utils.ts';
import { X } from '@/shared/icons/index.ts';

import { addChip } from './chip-input.model.ts';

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
  /** Lower-case each chip (tags). */
  lowercase?: boolean;
  /** Chip tint classes. */
  chipClassName?: string;
  disabled?: boolean;
  testId?: string;
}

/**
 * A chip list with its input (keywords, reply lines, wordings, tags): Enter or blur adds the
 * draft, Backspace in an empty input removes the last chip, each chip has a × button.
 */
export function ChipInput(props: ChipInputProps) {
  const { value, onChange, max, lowercase } = props;
  const [draft, setDraft] = useState('');
  const inputId = useId();

  const commit = () => {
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

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commit();
    } else if (event.key === 'Backspace' && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="border-input bg-background flex flex-wrap items-center gap-1.5 rounded-xl border-[1.5px] p-1.5">
      {value.map((chip) => (
        <span
          key={chip}
          data-slot="pill"
          className={cn(
            'bg-muted inline-flex max-w-full items-center gap-1 rounded-full py-0.5 ps-2.5 pe-0.5 text-[0.8125rem] font-semibold',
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
        onBlur={() => draft.trim() && commit()}
        placeholder={props.placeholder}
        aria-label={props.label}
        maxLength={props.maxLength}
        disabled={props.disabled}
        data-testid={props.testId}
        data-slot="input"
        className="min-w-40 flex-1 bg-transparent px-1.5 py-1 text-sm outline-none"
      />
    </div>
  );
}
