import { useId } from 'react';

import { cn } from '@/lib/utils.ts';

/** One choice of {@link ChoiceChips}. */
export interface Choice<TValue extends string> {
  value: TValue;
  label: string;
}

/**
 * A row of 32px chips that pick one value (audience.md › Filter rule: "Match",
 * "When", Yes / No) — a radio group; the chosen chip is inverted.
 */
export function ChoiceChips<TValue extends string>({
  label,
  value,
  choices,
  onChange,
  testIdPrefix,
}: {
  label: string;
  value: TValue;
  choices: readonly Choice<TValue>[];
  onChange: (value: TValue) => void;
  testIdPrefix?: string;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {choices.map((choice) => {
        const on = choice.value === value;
        return (
          <label
            key={choice.value}
            data-slot="pill"
            className={cn(
              'text-body relative inline-flex min-h-8 cursor-pointer items-center justify-center rounded-full border px-3 font-semibold transition-colors',
              'has-focus-visible:outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
              on
                ? 'bg-foreground text-background border-foreground'
                : 'border-border hover:bg-accent text-foreground',
            )}
          >
            {/* The native radio holds the state; the label around it is the visual chip.
                (This comment leads the label on purpose: jsx-a11y 6.10's
                label-has-associated-control crashes on a label whose first child is an element.) */}
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={on}
              data-testid={testIdPrefix ? `${testIdPrefix}-${choice.value}` : undefined}
              onChange={() => onChange(choice.value)}
              className="sr-only"
            />
            {choice.label}
          </label>
        );
      })}
    </div>
  );
}
