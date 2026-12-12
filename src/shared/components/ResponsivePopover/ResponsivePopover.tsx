import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from '@/shared/components/BottomSheet/index.ts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover.tsx';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';

/**
 * A menu-like panel that is a popover from 768px and a bottom sheet below it
 * (launch KICKOFF §3.2 / §3.5, D2, D3 — the identity menu, the You menu, the
 * notification feed). The popover pops in over 160ms with radius 20 and the
 * pop shadow; the sheet slides up over 280ms. Radix (and vaul) own Esc, the
 * outside click and handing focus back to the trigger.
 *
 * ```tsx
 * <ResponsivePopover
 *   open={open}
 *   onOpenChange={setOpen}
 *   label={t(KEYS.you)}
 *   trigger={<button type="button">…</button>}
 * >
 *   …rows…
 * </ResponsivePopover>
 * ```
 */
export function ResponsivePopover({
  open,
  onOpenChange,
  trigger,
  label,
  sheetTitle,
  align = 'end',
  className,
  testId,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The button that opens it — one element, `asChild`. */
  trigger: ReactNode;
  /** The panel's accessible name (the popover's label; the sheet's title by default). */
  label: string;
  /** A visible title for the phone sheet when it differs from `label`. */
  sheetTitle?: string;
  align?: 'start' | 'center' | 'end';
  /** Popover width and padding (default 300px wide, 8px padding). */
  className?: string;
  testId?: string;
  children: ReactNode;
}) {
  const desktop = useMediaQuery(MEDIA_QUERIES.desktop);

  if (desktop) {
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          align={align}
          sideOffset={12}
          collisionPadding={14}
          aria-label={label}
          data-testid={testId}
          data-frame="popover"
          className={cn(
            'data-[state=open]:animate-menu-pop bg-card max-h-[calc(100dvh-7.5rem)] w-75 max-w-[calc(100vw-1.75rem)] overflow-y-auto rounded-xl p-2 shadow-(--elevation-menu)',
            className,
          )}
        >
          {children}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetTrigger asChild>{trigger}</BottomSheetTrigger>
      <BottomSheetContent
        size="menu"
        aria-describedby={undefined}
        data-testid={testId}
        data-frame="sheet"
      >
        <BottomSheetHeader>
          <BottomSheetTitle>{sheetTitle ?? label}</BottomSheetTitle>
        </BottomSheetHeader>
        <BottomSheetBody className="pb-[calc(1rem+env(safe-area-inset-bottom,0rem))]">
          {children}
        </BottomSheetBody>
      </BottomSheetContent>
    </BottomSheet>
  );
}
