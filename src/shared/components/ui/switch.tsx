import './switch.css';

import { Switch as SwitchPrimitive } from 'radix-ui';
import type * as React from 'react';

import { cn } from '@/lib/utils.ts';

/**
 * Local changes to the shadcn switch (re-apply after a shadcn refresh): the
 * design's one switch (prototype `fwSwitch`, H:5009) — a 36×20 track, the
 * preset's `switch-on` green when on and the design's `faint` fill when off (#7A7290:
 * the `input` grey 60% toward `muted-foreground`, light and dark), a 16px
 * thumb 2px in that stays white in both modes (`brand-foreground` is the
 * preset's mode-independent white) and mirrors under RTL. The track animates
 * its colour and focus ring, not `all`; the thumb travels 200ms on the strong
 * ease-in-out (`switch.css`, change-motion-consistency).
 */
function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer data-[state=checked]:bg-switch-on focus-visible:ring-ring/50 inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent transition-[background-color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 data-[state=unchecked]:bg-[color-mix(in_oklch,var(--color-input)_60%,var(--color-muted-foreground))]',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'bg-brand-foreground pointer-events-none block size-4 rounded-full shadow-xs ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0 rtl:data-[state=checked]:-translate-x-4',
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
