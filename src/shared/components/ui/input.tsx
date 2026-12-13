import * as React from 'react';

import { cn } from '@/lib/utils.ts';

import { fieldTextSize } from './field-text-size.ts';

/**
 * Text input primitive: the design's field (prototype "Consistency standard":
 * a hairline `line` edge, radius 12 — not the darker `input` boundary, D163).
 * Focus is the design's (prototype `input:focus`, H:742):
 * the border turns `primary` with a 3px `accent` (pri-soft) halo — an invalid
 * field too, its red helper text carrying the error; disabled keeps the typed
 * value in full ink on the muted fill, not a 50% dim that reads as a placeholder.
 *
 * Forwards its `ref` to the underlying `<input>` so it works with
 * `react-hook-form`'s `register()` on React 18 (a plain function component
 * would silently drop the ref, leaving the field unregistered).
 */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  function Input({ className, type, ...props }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground border-border disabled:bg-muted h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed',
          'focus-visible:border-primary focus-visible:ring-accent focus-visible:ring-[3px]',
          'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive aria-invalid:focus-visible:border-primary aria-invalid:focus-visible:ring-accent',
          fieldTextSize(className),
          className,
        )}
        {...props}
      />
    );
  },
);

export { Input };
