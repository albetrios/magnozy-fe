/**
 * Vendored shadcn/ui primitive, TRIMMED and restyled for the launch —
 * re-apply after a shadcn refresh (`pnpm dlx shadcn@latest add dialog`).
 *
 * The centred dialog: the root, trigger, close, content, title and
 * description. Launch motion (KICKOFF §3.5, D50): the panel pops in over
 * 220ms (`animate-dialog-pop`), radius 24 (`rounded-2xl`), the `dialog`
 * shadow from the look's `[data-slot='dialog-content']` rule, over the
 * design's blurred scrim. Below 640px a dialog is a bottom sheet — compose
 * `ResponsiveDialog` (`@/shared/components/ResponsiveDialog`) instead of
 * switching here. Esc closes the topmost layer and focus returns to the
 * opener (Radix). On open, focus lands where the design's focus manager puts
 * it (`initial-focus.ts`: a field, else the primary action, else the panel) —
 * never on the ×.
 */
import { XIcon } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type * as React from 'react';

import { closeControlClassName } from '@/lib/icon-surface.ts';
import { cn } from '@/lib/utils.ts';

import { focusDesignInitial } from './initial-focus.ts';

/**
 * The design's 40px bordered square close (prototype `[data-fw-ib]`, the legal
 * dialog's and every sheet's ×): the card's white, a hairline, a faint fill on
 * hover; focus is the preset's outline ring. The bottom sheet's × shares it.
 */
export const SURFACE_CLOSE_CLASS =
  'bg-card text-foreground hover:bg-muted hover:text-foreground inline-flex size-10 items-center justify-center border p-0 [&_svg]:size-4.5';

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogContent({
  className,
  children,
  closeLabel,
  overlayClassName,
  onOpenAutoFocus = focusDesignInitial,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** The × button's accessible name; omit to draw no × (the footer closes it). */
  closeLabel?: string;
  overlayClassName?: string;
}) {
  return (
    <DialogPrimitive.Portal data-slot="dialog-portal">
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className={cn(
          'bg-overlay/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 z-overlay fixed inset-0 backdrop-blur-xs data-[state=open]:duration-180',
          overlayClassName,
        )}
      />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'bg-card text-card-foreground data-[state=open]:animate-dialog-pop z-overlay fixed start-1/2 top-1/2 flex max-h-[calc(100dvh-2rem)] w-[min(100vw-2rem,32.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-2xl p-6 outline-none rtl:translate-x-1/2',
          className,
        )}
        onOpenAutoFocus={onOpenAutoFocus}
        {...props}
      >
        {children}
        {closeLabel ? (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            aria-label={closeLabel}
            className={cn(
              closeControlClassName,
              SURFACE_CLOSE_CLASS,
              'absolute end-4 top-4',
            )}
          >
            <XIcon aria-hidden="true" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('font-heading text-xl font-bold tracking-tight', className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
}

export { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger };
