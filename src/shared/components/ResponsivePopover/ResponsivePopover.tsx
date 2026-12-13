import { Slot } from 'radix-ui';
import { type KeyboardEvent, type MouseEvent, type ReactNode, useId } from 'react';
import { useTranslation } from 'react-i18next';

import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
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
import { rememberMenuOpener } from '@/shared/hooks/useFocusReturn/index.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';

import { focusFirstMenuItem, handleMenuKey } from './menu-keyboard.ts';

/**
 * A menu-like panel that is a popover from 768px and a bottom sheet below it
 * (launch KICKOFF §3.2 / §3.5, D2, D3 — the identity menu, the You menu, the
 * notification feed). The popover pops in over 160ms with radius 20 and the
 * pop shadow; the sheet slides up over 280ms. Radix (and vaul) own Esc, the
 * outside click and handing focus back to the trigger.
 *
 * With `menu`, the panel is a `role="menu"` (D78): its rows are `menuitem`s
 * (`tabIndex={-1}`), it opens on the first one, ↓ / ↑ / Home / End and a letter
 * move between them, Tab closes it, and ↓ / ↑ on the button open it. A dialog an
 * item opens hands focus back to the button when it closes (`data-return-focus-to`).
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
  menu = false,
  bareSheet = false,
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
  /** A menu of actions (role="menu", roving focus) rather than a panel of content. */
  menu?: boolean;
  /**
   * The phone sheet without its visible title and × (the Audience filter sheet,
   * whose content heads itself): the title stays for assistive tech; the sheet
   * still closes on a drag, a tap above it, or Esc.
   */
  bareSheet?: boolean;
  children: ReactNode;
}) {
  const desktop = useMediaQuery(MEDIA_QUERIES.desktop);
  const { t } = useTranslation(I18N_NAMESPACES.common);
  const triggerId = useId();
  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) =>
    handleMenuKey(event, () => onOpenChange(false));
  const onMenuPick = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('[role^="menuitem"]'))
      rememberMenuOpener(document.getElementById(triggerId));
  };
  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    onOpenChange(true);
  };
  const menuTrigger = menu ? (
    <Slot.Root id={triggerId} aria-haspopup="menu" onKeyDown={onTriggerKeyDown}>
      {trigger}
    </Slot.Root>
  ) : (
    trigger
  );
  const openOnFirstItem = menu
    ? (event: Event) => {
        event.preventDefault();
        focusFirstMenuItem(event.currentTarget as HTMLElement | null);
      }
    : undefined;

  if (desktop) {
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>{menuTrigger}</PopoverTrigger>
        <PopoverContent
          {...(menu
            ? {
                role: 'menu',
                'data-return-focus-to': triggerId,
                onClickCapture: onMenuPick,
              }
            : {})}
          onKeyDown={menu ? onMenuKeyDown : undefined}
          onOpenAutoFocus={openOnFirstItem}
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
      <BottomSheetTrigger asChild>{menuTrigger}</BottomSheetTrigger>
      <BottomSheetContent
        onOpenAutoFocus={openOnFirstItem}
        size="menu"
        // The design's phone sheets carry the 40px bordered × beside the title.
        closeLabel={bareSheet ? undefined : t('a11y.close')}
        aria-describedby={undefined}
        data-testid={testId}
        data-frame="sheet"
      >
        <BottomSheetHeader className={cn(bareSheet && 'sr-only')}>
          <BottomSheetTitle>{sheetTitle ?? label}</BottomSheetTitle>
        </BottomSheetHeader>
        <BottomSheetBody className="pb-[calc(1rem+env(safe-area-inset-bottom,0rem))]">
          {menu ? (
            <div
              role="menu"
              tabIndex={-1}
              aria-label={label}
              data-return-focus-to={triggerId}
              onKeyDown={onMenuKeyDown}
              onClickCapture={onMenuPick}
            >
              {children}
            </div>
          ) : (
            children
          )}
        </BottomSheetBody>
      </BottomSheetContent>
    </BottomSheet>
  );
}
