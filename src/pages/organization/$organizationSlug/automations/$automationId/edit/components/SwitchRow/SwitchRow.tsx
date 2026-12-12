import { type ReactNode, useId } from 'react';

import { Switch } from '@/shared/components/ui/switch.tsx';

/**
 * Props for a labelled switch row in the builder: the switch state, help line, badge and
 * test id.
 */
export interface SwitchRowProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** A line under the label. */
  help?: ReactNode;
  /** A pill after the label ("Creator"). */
  badge?: ReactNode;
  disabled?: boolean;
  testId?: string;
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
}: SwitchRowProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold">
          {label}
          {badge}
        </label>
        {help ? (
          <p className="text-muted-foreground mt-0.5 text-[0.78125rem]">{help}</p>
        ) : null}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        data-testid={testId}
        className="data-[state=checked]:bg-success mt-0.5"
      />
    </div>
  );
}
