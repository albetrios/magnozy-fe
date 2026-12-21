import { type ReactNode, useId } from 'react';

import { cn } from '@/lib/utils.ts';
import { Switch } from '@/shared/components/ui/switch.tsx';

/**
 * Props for a labelled switch row in the builder: the switch state, help line, badge and
 * test id.
 */
export interface SwitchRowProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** A line under the label — also the switch's description for screen readers. */
  help?: ReactNode;
  /** A pill after the label ("Creator"); drawn in the label but kept out of the switch's name. */
  badge?: ReactNode;
  disabled?: boolean;
  testId?: string;
  /**
   * Drawn as the prototype's option row (`data-fw-optrow`): its own bordered card, a 12.5px
   * bold label and the help beside the switch.
   */
  boxed?: boolean;
}

/** A labelled switch row (the builder's on / off options). */
export function SwitchRow({
  label,
  checked,
  onCheckedChange,
  help,
  badge,
  disabled,
  testId,
  boxed,
}: SwitchRowProps) {
  const id = useId();
  const helpId = useId();
  return (
    <div
      data-slot={boxed ? 'card' : undefined}
      className={cn(
        'flex items-start gap-3',
        boxed && 'bg-card items-center gap-3.5 rounded-lg border-[1.5px] px-3 py-2',
      )}
    >
      <div className="min-w-0 flex-1">
        <label
          htmlFor={id}
          className={cn(
            'flex items-center gap-2 font-semibold',
            boxed ? 'text-[0.78125rem] leading-[1.4] font-bold' : 'text-sm',
          )}
        >
          {label}
          {badge}
        </label>
        {help ? (
          <p
            id={helpId}
            className={cn(
              'text-muted-foreground text-[0.78125rem]',
              boxed ? 'mt-px leading-[1.4]' : 'mt-0.5',
            )}
          >
            {help}
          </p>
        ) : null}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        // The name is the label alone: a badge beside it ("Creator") is not part of it.
        aria-label={label}
        aria-describedby={help ? helpId : undefined}
        data-testid={testId}
        className={boxed ? undefined : 'mt-0.5'}
      />
    </div>
  );
}
