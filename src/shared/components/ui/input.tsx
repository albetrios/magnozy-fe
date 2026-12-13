import * as React from 'react';

import { cn } from '@/lib/utils.ts';

import { FIELD_FOCUS_CLASS, fieldTextSize } from './field-text-size.ts';

/**
 * Text input primitive: the design's field (prototype "Consistency standard":
 * a hairline `line` edge, radius 12 — not the darker `input` boundary, D163).
 * Focus is the design's (prototype `[data-fw-root] :focus-visible`, H:259,
 * and the field's own `style-focus`, H:3258): the edge turns `pri-deep` and a
 * 2px `pri-deep` outline sits 2px off it — an invalid field too, its red
 * helper text carrying the error; disabled keeps the typed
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
          FIELD_FOCUS_CLASS,
          'aria-invalid:border-destructive',
          fieldTextSize(className),
          className,
        )}
        {...props}
      />
    );
  },
);

export { Input };
