import { type ComponentProps, createContext, type ReactNode, use, useState } from 'react';

import { cn } from '@/lib/utils.ts';
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { useEnterAnimationProps } from '@/shared/components/LazyOverlay/index.ts';
import { Sheet, SheetContent, SheetTitle } from '@/shared/components/ui/sheet.tsx';
import {
  type OverlayAutoFocusHandlers,
  useOverlayOpenerReturn,
} from '@/shared/hooks/useFocusReturn/index.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';

/** The phone sheet's two heights (prototype: 76dvh, dragged up to the full screen). */
const PHONE_SHEET_SNAP_POINTS = [0.76, 1] as const;

const ResponsiveDrawerFrame = createContext<'drawer' | 'sheet'>('drawer');

/** Whether the phone sheet is dragged up to the full screen (its last snap point). */
const ResponsiveDrawerFull = createContext(false);

/**
 * A record drawer that is a right (inline-end) drawer from 768px and a phone
 * bottom sheet below it (launch KICKOFF §3.5 — contact detail and the like):
 * the drawer slides in over 260ms; the phone sheet opens at 76dvh and drags
 * to the full screen. URL-driven callers pass `open` from the route and
 * navigate in `onOpenChange`.
 *
 * ```tsx
 * <ResponsiveDrawer open onOpenChange={(next) => !next && closeToList()}>
 *   <ResponsiveDrawerContent closeLabel={t(KEYS.close)}>
 *     <ResponsiveDrawerHeader>
 *       <ResponsiveDrawerTitle>{contact.name}</ResponsiveDrawerTitle>
 *     </ResponsiveDrawerHeader>
 *     <ResponsiveDrawerBody>…</ResponsiveDrawerBody>
 *   </ResponsiveDrawerContent>
 * </ResponsiveDrawer>
 * ```
 */
function ResponsiveDrawer({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const desktop = useMediaQuery(MEDIA_QUERIES.desktop);
  const [snap, setSnap] = useState<number | string | null>(PHONE_SHEET_SNAP_POINTS[0]);
  if (desktop) {
    return (
      <ResponsiveDrawerFrame value="drawer">
        <Sheet open={open} onOpenChange={onOpenChange}>
          {children}
        </Sheet>
      </ResponsiveDrawerFrame>
    );
  }
  return (
    <ResponsiveDrawerFrame value="sheet">
      <ResponsiveDrawerFull value={snap === PHONE_SHEET_SNAP_POINTS[1]}>
        <BottomSheet
          open={open}
          onOpenChange={onOpenChange}
          snapPoints={[...PHONE_SHEET_SNAP_POINTS]}
          activeSnapPoint={snap}
          setActiveSnapPoint={setSnap}
        >
          {children}
        </BottomSheet>
      </ResponsiveDrawerFull>
    </ResponsiveDrawerFrame>
  );
}

function ResponsiveDrawerContent({
  className,
  closeLabel,
  children,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: Omit<ComponentProps<'div'>, 'ref'> &
  OverlayAutoFocusHandlers & {
    /** The drawer's × name (desktop); the phone sheet closes by drag or Esc. */
    closeLabel?: string;
  }) {
  const frame = use(ResponsiveDrawerFrame);
  // A drawer opened from the URL has no Radix trigger to hand focus back to (the phone
  // sheet's BottomSheetContent does the same).
  const focusReturn = useOverlayOpenerReturn({ onOpenAutoFocus, onCloseAutoFocus });
  const full = use(ResponsiveDrawerFull);
  // A lazy drawer whose placeholder already slid in does not slide in again.
  const enter = useEnterAnimationProps();
  if (frame === 'drawer') {
    return (
      <SheetContent
        {...focusReturn}
        data-frame="drawer"
        showCloseButton={Boolean(closeLabel)}
        className={cn(
          'bg-card data-[state=open]:animate-drawer-slide w-full gap-0 sm:max-w-[30rem]',
          className,
        )}
        {...props}
        style={{ ...props.style, ...enter.style }}
      >
        {children}
      </SheetContent>
    );
  }
  return (
    <BottomSheetContent
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
      data-frame="sheet"
      size="wide"
      // The snap sheet rides vaul's own transform transition (it rests at the 76%
      // snap, the page dimmed above it), not the sheet's slide-in keyframes.
      animated={false}
      data-snap={full ? 'full' : 'partial'}
      // The sheet is a full screen tall and rests 24dvh below the fold at the 76%
      // snap: until it is dragged up, that strip is padded off, so the body's end
      // and the footer stay on screen at every snap.
      className={cn(
        'h-dvh data-[vaul-drawer-direction=bottom]:max-h-dvh',
        !full && 'pb-[24dvh]',
        className,
      )}
      {...props}
    >
      {children}
    </BottomSheetContent>
  );
}

function ResponsiveDrawerHeader({ className, ...props }: ComponentProps<'div'>) {
  const frame = use(ResponsiveDrawerFrame);
  if (frame === 'sheet') return <BottomSheetHeader className={className} {...props} />;
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        'border-border flex shrink-0 items-center gap-3 border-b px-5 py-4 pe-14',
        className,
      )}
      {...props}
    />
  );
}

function ResponsiveDrawerTitle({ className, ...props }: ComponentProps<'h2'>) {
  const frame = use(ResponsiveDrawerFrame);
  if (frame === 'sheet') return <BottomSheetTitle className={className} {...props} />;
  return (
    <SheetTitle
      className={cn(
        'font-heading min-w-0 flex-1 text-lg font-bold tracking-tight',
        className,
      )}
      {...props}
    />
  );
}

function ResponsiveDrawerBody({ className, ...props }: ComponentProps<'div'>) {
  const frame = use(ResponsiveDrawerFrame);
  if (frame === 'sheet') return <BottomSheetBody className={className} {...props} />;
  return (
    <div
      data-slot="drawer-body"
      className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain p-5', className)}
      {...props}
    />
  );
}

function ResponsiveDrawerFooter({ className, ...props }: ComponentProps<'div'>) {
  const frame = use(ResponsiveDrawerFrame);
  if (frame === 'sheet') return <BottomSheetFooter className={className} {...props} />;
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        'border-border flex shrink-0 items-center justify-end gap-2 border-t px-5 py-3',
        className,
      )}
      {...props}
    />
  );
}

export {
  ResponsiveDrawer,
  ResponsiveDrawerBody,
  ResponsiveDrawerContent,
  ResponsiveDrawerFooter,
  ResponsiveDrawerHeader,
  ResponsiveDrawerTitle,
};
