import type * as React from 'react';

import { cn } from '@/lib/utils.ts';
import { useEnterAnimationProps } from '@/shared/components/LazyOverlay/index.ts';
import { SURFACE_CLOSE_CLASS } from '@/shared/components/ui/dialog.tsx';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@/shared/components/ui/drawer.tsx';
import { focusDesignInitial } from '@/shared/components/ui/initial-focus.ts';
import { useOverlayOpenerReturn } from '@/shared/hooks/useFocusReturn/index.ts';
import { X } from '@/shared/icons/index.ts';

/**
 * The launch's bottom sheet (KICKOFF §3.5, prototype css 746–750, H:1131–1139):
 * a sheet rising from the bottom edge — radius 28 28 0 0, a grab bar, up to
 * 88dvh, sliding up over 340ms (`fw-slideup`; instant under reduced motion).
 * Built on the vaul drawer (`ui/drawer.tsx`), so it drags to dismiss, traps
 * focus, closes on Esc (topmost layer first) and returns focus to the opener.
 *
 * Widths: `wide` 1040 (settings, builder, broadcast editor), `picker` 900
 * (new automation), `menu` 560 (identity / You / notifications on phones).
 * `fullScreenOnPhone` takes the whole screen ≤ 640px (connect, D7).
 *
 * ```tsx
 * <BottomSheet open={open} onOpenChange={setOpen}>
 *   <BottomSheetContent size="picker" aria-describedby={undefined}>
 *     <BottomSheetHeader>
 *       <BottomSheetTitle>{t(KEYS.title)}</BottomSheetTitle>
 *     </BottomSheetHeader>
 *     <BottomSheetBody>…</BottomSheetBody>
 *     <BottomSheetFooter>…</BottomSheetFooter>
 *   </BottomSheetContent>
 * </BottomSheet>
 * ```
 */
function BottomSheet(props: React.ComponentProps<typeof Drawer>) {
  // vaul keeps focus where it was on open unless `autoFocus` (its default is false): a
  // keyboard user would be left on the page behind a modal sheet. Radix then focuses
  // the sheet's first control, or what the sheet's own `onOpenAutoFocus` picks.
  return (
    // eslint-disable-next-line jsx-a11y/no-autofocus -- vaul's option (move focus into the open modal sheet), not the DOM autofocus attribute
    <Drawer direction="bottom" autoFocus {...props} />
  );
}

const BOTTOM_SHEET_WIDTH = {
  wide: 'max-w-[65rem]',
  picker: 'max-w-[56.25rem]',
  menu: 'max-w-[35rem]',
} as const;

type BottomSheetSize = keyof typeof BOTTOM_SHEET_WIDTH;

function BottomSheetContent({
  className,
  size = 'wide',
  fullScreenOnPhone = false,
  animated = true,
  closeLabel,
  onOpenAutoFocus,
  onCloseAutoFocus,
  overlayClassName,
  children,
  ...props
}: React.ComponentProps<typeof DrawerContent> & {
  size?: BottomSheetSize;
  /** Full screen at ≤ 640px, no radius and no grab bar (connect, D7). */
  fullScreenOnPhone?: boolean;
  /**
   * The × button's accessible name: the design's 40px bordered close in the
   * sheet's top end corner (prototype sheets, `[data-fw-ib]`), and the header
   * leaves room for it. Omit for a sheet that draws its own close.
   */
  closeLabel?: string;
}) {
  // A sheet opened from the URL (`…/create`, `…/$id`) has no Radix trigger to hand focus back to.
  // Without its own handler a sheet opens where the design's focus manager puts
  // focus (a field, else the primary action, else the sheet) — never on the ×.
  const focusReturn = useOverlayOpenerReturn({
    onOpenAutoFocus: onOpenAutoFocus ?? focusDesignInitial,
    onCloseAutoFocus,
  });
  // A lazy sheet whose placeholder already slid in does not slide in again.
  const replayed = Boolean(useEnterAnimationProps().style);
  const slideIn = animated && !replayed;
  return (
    <DrawerContent
      {...focusReturn}
      showHandle={false}
      animated={false}
      // The scrim is already up under the placeholder: it does not fade in a second time.
      overlayClassName={cn(
        replayed && 'data-[state=open]:animate-none!',
        overlayClassName,
      )}
      data-size={size}
      data-has-close={closeLabel ? '' : undefined}
      className={cn(
        'data-has-close:[&_[data-slot=bottom-sheet-header]]:pe-16',
        'bg-card text-card-foreground mx-auto w-full overflow-clip border-0 shadow-(--elevation-sheet)',
        'data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-[88dvh] data-[vaul-drawer-direction=bottom]:rounded-t-3xl data-[vaul-drawer-direction=bottom]:border-t-0',
        slideIn &&
          'data-[state=open]:animate-sheet-slide-vaul! max-md:data-[state=open]:animate-phone-sheet-slide-vaul!',
        // vaul's own `slideFromBottom` would play instead: the frame is already on screen.
        replayed && 'data-[state=open]:animate-none!',
        BOTTOM_SHEET_WIDTH[size],
        fullScreenOnPhone &&
          'max-sm:data-[vaul-drawer-direction=bottom]:h-dvh max-sm:data-[vaul-drawer-direction=bottom]:max-h-dvh max-sm:data-[vaul-drawer-direction=bottom]:rounded-none',
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        data-slot="pill"
        className={cn(
          'bg-border-strong mx-auto mt-2.5 mb-1 h-1.25 w-11 shrink-0 rounded-full',
          fullScreenOnPhone && 'max-sm:hidden',
        )}
      />
      {children}
      {closeLabel ? (
        <DrawerClose
          aria-label={closeLabel}
          data-testid="bottom-sheet-close"
          className={cn(SURFACE_CLOSE_CLASS, 'absolute end-4 top-4 z-10 rounded-md')}
        >
          <X aria-hidden="true" />
        </DrawerClose>
      ) : null}
    </DrawerContent>
  );
}

function BottomSheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="bottom-sheet-header"
      className={cn('flex shrink-0 items-center gap-3 px-5 pt-2 pb-3', className)}
      {...props}
    />
  );
}

function BottomSheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerTitle>) {
  return (
    <DrawerTitle
      className={cn(
        'font-heading min-w-0 flex-1 text-lg font-bold tracking-tight',
        className,
      )}
      {...props}
    />
  );
}

function BottomSheetDescription(props: React.ComponentProps<typeof DrawerDescription>) {
  return <DrawerDescription {...props} />;
}

/** The scrolling middle; the header and footer stay put. */
function BottomSheetBody({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="bottom-sheet-body"
      className={cn(
        'min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5',
        className,
      )}
      {...props}
    />
  );
}

/** The action bar: sticky at the bottom with the safe area under it. */
function BottomSheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="bottom-sheet-footer"
      className={cn(
        'border-border flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0rem))]',
        className,
      )}
      {...props}
    />
  );
}

export {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
  DrawerTrigger as BottomSheetTrigger,
};
export type { BottomSheetSize };
