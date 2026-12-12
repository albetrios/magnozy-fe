import { useId } from 'react';

import { cn } from '@/lib/utils.ts';
import { Label } from '@/shared/components/ui/label.tsx';
import type { AppIcon } from '@/shared/icons/index.ts';

/** One choice card. */
export interface Choice<T extends string> {
  value: T;
  label: string;
  hint: string;
  icon: AppIcon;
  testId: string;
}

/**
 * A radio group drawn as cards (broadcast-editor.md: the audience and timing
 * choices): native radios, so arrow keys move between them; the picked card
 * takes the ink edge. One column on phones, auto-fill from 230px wider.
 */
export function ChoiceCards<T extends string>({
  name,
  label,
  value,
  choices,
  onChange,
}: {
  name: string;
  label: string;
  value: T;
  choices: readonly Choice<T>[];
  onChange: (next: T) => void;
}) {
  const baseId = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14.375rem),1fr))] gap-2.5"
    >
      {choices.map((choice) => {
        const Icon = choice.icon;
        const picked = choice.value === value;
        const id = `${baseId}-${choice.value}`;
        return (
          <div key={choice.value} className="relative flex">
            <input
              id={id}
              type="radio"
              name={name}
              value={choice.value}
              checked={picked}
              onChange={() => onChange(choice.value)}
              data-testid={choice.testId}
              className="peer sr-only"
            />
            <Label
              htmlFor={id}
              data-picked={picked}
              className={cn(
                'border-border bg-card flex min-h-15 w-full cursor-pointer items-start gap-2.5 rounded-2xl border p-3 leading-normal transition-colors duration-150',
                'peer-focus-visible:border-foreground',
                picked && 'border-foreground bg-muted',
              )}
            >
              <Icon aria-hidden className="mt-0.5 size-4 flex-none" />
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{choice.label}</span>
                {choice.hint ? (
                  <span className="text-caption text-muted-foreground font-normal">
                    {choice.hint}
                  </span>
                ) : null}
              </span>
            </Label>
          </div>
        );
      })}
    </div>
  );
}
