import type { ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import type { AppIcon } from '@/shared/icons/index.ts';

/**
 * One row of the shell's menus (identity, You): 44px, an 18px icon, the label
 * and an optional trailing note — the prototype's `m.style` rows (H:6674–6687).
 * A disabled row stays focusable-free and says why in `note`. A `menuitem` of a
 * `ResponsivePopover menu`: the menu moves focus between rows (D78), so a row
 * is never a Tab stop of its own.
 */
export function ShellMenuItem({
  icon: Icon,
  label,
  onSelect,
  note,
  disabled = false,
  tone = 'default',
  testId,
  trailing,
  iconClassName,
}: {
  icon: AppIcon;
  label: string;
  onSelect?: () => void;
  /** A short muted note at the end ("Owners only"). */
  note?: string;
  disabled?: boolean;
  tone?: 'default' | 'danger';
  testId?: string;
  trailing?: ReactNode;
  /** Extra icon classes — e.g. `rtl:-scale-x-100` for a directional arrow. */
  iconClassName?: string;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={onSelect}
      disabled={disabled}
      data-testid={testId}
      data-slot="shell-menu-item"
      className={cn(
        // 44px rows 4px apart, muted ink, radius 14 (H:6635 `item`).
        'text-body mt-1 flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-start font-semibold transition-colors',
        'hover:bg-muted focus-visible:bg-muted disabled:cursor-not-allowed disabled:opacity-60',
        tone === 'default' && 'text-muted-foreground hover:text-foreground',
        tone === 'danger' &&
          'text-destructive hover:bg-destructive-tint focus-visible:bg-destructive-tint',
      )}
    >
      <Icon className={cn('size-4.5 flex-none', iconClassName)} aria-hidden />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {note ? (
        <span className="text-muted-foreground text-caption flex-none font-medium">
          {note}
        </span>
      ) : null}
      {trailing}
    </button>
  );
}

/** The 1px rule between a menu's groups. */
export function ShellMenuDivider() {
  return <div role="separator" className="bg-border mx-1 my-1.5 h-px" />;
}
