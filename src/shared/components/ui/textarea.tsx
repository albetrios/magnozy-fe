import * as React from 'react';

import { cn } from '@/lib/utils.ts';

import { fieldTextSize } from './field-text-size.ts';

/**
 * Multi-line text input primitive — the same focus and disabled look as
 * `input.tsx` (a `primary` border with a 3px `accent` halo; muted fill when off).
 *
 * Forwards its `ref` to the underlying `<textarea>` so it works with
 * `react-hook-form`'s `register()` on React 18 (a plain function component
 * would drop the ref and leave the field unregistered).
 */
const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        data-slot="textarea"
        className={cn(
          'border-border placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-accent aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive aria-invalid:focus-visible:border-primary aria-invalid:focus-visible:ring-accent dark:bg-input/30 disabled:bg-muted flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed',
          fieldTextSize(className),
          className,
        )}
        {...props}
      />
    );
  },
);

export { Textarea };
