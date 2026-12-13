import { useState } from 'react';

import { cn } from '@/lib/utils.ts';
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { type AppIcon, MoreHorizontal } from '@/shared/icons/index.ts';

/** One item in a connected account row's "…" menu. */
export interface RowMenuItem {
  label: string;
  icon: AppIcon;
  onSelect: () => void;
  danger?: boolean;
  testId: string;
}

/**
 * A row's "…" menu (md:settings-connected-accounts.md Menus): a dropdown from 768px,
 * a bottom sheet of the same items below it (H:56–63 — the prototype's phone menus).
 */
export function RowMenu({
  label,
  title,
  items,
  testId,
}: {
  /** The trigger's accessible name ("More for {name}"). */
  label: string;
  /** The phone sheet's title (the row's name). */
  title: string;
  items: readonly RowMenuItem[];
  testId: string;
}) {
  const desktop = useMediaQuery(MEDIA_QUERIES.desktop);
  const [open, setOpen] = useState(false);
  const trigger = (
    <Button
      variant="outline"
      size="icon"
      className="size-10 rounded-md"
      aria-label={label}
      data-testid={testId}
      onClick={desktop ? undefined : () => setOpen(true)}
    >
      <MoreHorizontal className="size-4.5" aria-hidden />
    </Button>
  );

  if (desktop) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-50 rounded-lg p-1.5">
          {items.map((item) => (
            <DropdownMenuItem
              key={item.testId}
              variant={item.danger ? 'destructive' : 'default'}
              className="min-h-11 rounded-md font-semibold"
              onSelect={item.onSelect}
              data-testid={item.testId}
            >
              {/* The desktop menu is text only (H:7806); the phone sheet keeps the icons. */}
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <>
      {trigger}
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent size="menu" aria-describedby={undefined}>
          <BottomSheetHeader>
            <BottomSheetTitle>{title}</BottomSheetTitle>
          </BottomSheetHeader>
          <BottomSheetBody>
            <ul className="flex flex-col gap-1">
              {items.map((item) => (
                <li key={item.testId}>
                  <Button
                    variant="ghost"
                    className={cn(
                      'min-h-12 w-full justify-start gap-3 rounded-md text-[0.9375rem] font-semibold',
                      item.danger && 'text-destructive',
                    )}
                    onClick={() => {
                      setOpen(false);
                      item.onSelect();
                    }}
                    data-testid={item.testId}
                  >
                    <item.icon className="size-4.5" aria-hidden />
                    {item.label}
                  </Button>
                </li>
              ))}
            </ul>
          </BottomSheetBody>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
}
