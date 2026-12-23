import { type ComponentProps, createContext, type ReactNode, use } from 'react';

import { cn } from '@/lib/utils.ts';
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog.tsx';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';

/** Which frame the dialog is in right now — the parts read it. */
const ResponsiveDialogFrame = createContext<'dialog' | 'sheet'>('dialog');

/**
 * A dialog that is a centred dialog from 640px and a bottom sheet below it
 * (launch KICKOFF §3.5, D50 — legal, confirmations, small forms). One
 * compound API, two frames: the parts below render the right primitive for
 * the frame. Pops in over 220ms as a dialog; slides up as a sheet.
 *
 * ```tsx
 * <ResponsiveDialog open={open} onOpenChange={setOpen}>
 *   <ResponsiveDialogContent closeLabel={t(KEYS.close)}>
 *     <ResponsiveDialogTitle>{t(KEYS.title)}</ResponsiveDialogTitle>
 *     <ResponsiveDialogBody>…</ResponsiveDialogBody>
 *     <ResponsiveDialogFooter>…</ResponsiveDialogFooter>
 *   </ResponsiveDialogContent>
 * </ResponsiveDialog>
 * ```
 */
function ResponsiveDialog({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const wide = useMediaQuery(MEDIA_QUERIES.dialog);
  const frame = wide ? 'dialog' : 'sheet';
  const Root = wide ? Dialog : BottomSheet;
  return (
    <ResponsiveDialogFrame value={frame}>
      <Root open={open} onOpenChange={onOpenChange}>
        {children}
      </Root>
    </ResponsiveDialogFrame>
  );
}

function ResponsiveDialogContent({
  className,
  closeLabel,
  overlayClassName,
  layerClassName,
  children,
  ...props
}: Omit<ComponentProps<typeof DialogContent>, 'ref'> & {
  closeLabel?: string;
  /** The z-index of the dialog and its scrim, both frames, when it opens over a raised layer. */
  layerClassName?: string;
}) {
  const frame = use(ResponsiveDialogFrame);
  if (frame === 'dialog') {
    return (
      <DialogContent
        data-frame="dialog"
        closeLabel={closeLabel}
        overlayClassName={cn(layerClassName, overlayClassName)}
        className={cn(layerClassName, className)}
        {...props}
      >
        {children}
      </DialogContent>
    );
  }
  return (
    <BottomSheetContent
      data-frame="sheet"
      size="menu"
      closeLabel={closeLabel}
      overlayClassName={layerClassName}
      className={cn(layerClassName, className)}
      {...props}
    >
      {children}
    </BottomSheetContent>
  );
}

function ResponsiveDialogTitle({ className, ...props }: ComponentProps<'h2'>) {
  const frame = use(ResponsiveDialogFrame);
  if (frame === 'dialog') return <DialogTitle className={className} {...props} />;
  return (
    <BottomSheetHeader className="px-0 pt-0">
      <BottomSheetTitle className={cn('px-5', className)} {...props} />
    </BottomSheetHeader>
  );
}

function ResponsiveDialogDescription({ className, ...props }: ComponentProps<'p'>) {
  const frame = use(ResponsiveDialogFrame);
  return frame === 'dialog' ? (
    <DialogDescription className={className} {...props} />
  ) : (
    <BottomSheetDescription className={cn('px-5', className)} {...props} />
  );
}

function ResponsiveDialogBody({ className, ...props }: ComponentProps<'div'>) {
  const frame = use(ResponsiveDialogFrame);
  if (frame === 'sheet') return <BottomSheetBody className={className} {...props} />;
  return <div data-slot="dialog-body" className={cn('min-h-0', className)} {...props} />;
}

function ResponsiveDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  const frame = use(ResponsiveDialogFrame);
  if (frame === 'sheet') return <BottomSheetFooter className={className} {...props} />;
  return (
    <div
      data-slot="dialog-footer"
      className={cn('flex flex-wrap items-center justify-end gap-2', className)}
      {...props}
    />
  );
}

export {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
};
