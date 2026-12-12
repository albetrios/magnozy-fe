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
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {choices.map((choice) => {
        const on = choice.value === value;
        return (
          <button
            key={choice.value}
            type="button"
            role="radio"
            aria-checked={on}
            data-slot="pill"
            data-testid={testIdPrefix ? `${testIdPrefix}-${choice.value}` : undefined}
            onClick={() => onChange(choice.value)}
            className={cn(
              'text-body min-h-8 rounded-full border px-3 font-semibold transition-colors',
              on
                ? 'bg-foreground text-background border-foreground'
                : 'border-border hover:bg-accent text-foreground',
            )}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}
