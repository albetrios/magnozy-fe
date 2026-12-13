import './checkbox.css';

import { CheckIcon, MinusIcon } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import type * as React from 'react';

import { cn } from '@/lib/utils.ts';

/**
 * Local changes to the shadcn checkbox (re-apply after a shadcn refresh): the
 * design's box (prototype `box()`: 22px, a 7px-ish corner, a 1.5px faint edge,
 * the primary fill with a white tick when on — a rounded square, never round);
 * focus is the preset's keyboard outline. The tick pops in when it is checked (`checkbox.css`, change-motion-polish) —
 * 160ms from 90% on the strong ease-out; unchecking takes it away at once.
 */
function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer border-border-strong data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=checked]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground data-[state=indeterminate]:border-primary aria-invalid:border-destructive inline-flex size-5.5 shrink-0 items-center justify-center rounded-xs border-[1.5px] bg-transparent transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-55',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        {props.checked === 'indeterminate' ? (
          <MinusIcon className="size-3.5" strokeWidth={3} />
        ) : (
          <CheckIcon className="size-3.5" strokeWidth={3} />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
