import { cn } from '@/lib/utils.ts';

import { roleChipOf } from './role-chip.ts';

/**
 * A role as a small tinted pill with its icon (D43) — the invitation card's
 * "Editor role" and the workspace rows' role. The label is the caller's: the
 * role's name, or a sentence around it.
 */
export function RoleChip({
  roleName,
  label,
  size = 'md',
  className,
  testId,
}: Readonly<{
  roleName: string;
  label: string;
  /** `md` 12px with padding 4px 12px (invitation); `sm` 11.5px on an 18px line (rows). */
  size?: 'sm' | 'md';
  className?: string;
  testId?: string;
}>) {
  const { icon: Icon, tone } = roleChipOf(roleName);
  return (
    <span
      data-slot="pill"
      data-testid={testId}
      className={cn(
        'inline-flex items-center rounded-full font-bold',
        size === 'md'
          ? 'gap-1.25 px-3 py-1 text-xs'
          : 'gap-1 px-2 text-[11.5px] leading-4.5',
        tone,
        className,
      )}
    >
      <Icon aria-hidden="true" className={size === 'md' ? 'size-3' : 'size-2.75'} />
      {label}
    </span>
  );
}
