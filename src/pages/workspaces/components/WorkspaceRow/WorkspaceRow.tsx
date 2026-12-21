import { Link } from '@tanstack/react-router';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { organizationHome } from '@/lib/routes/index.ts';
import { cn } from '@/lib/utils.ts';
import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import { personInitials } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';
import { RoleChip } from '@/shared/components/RoleChip/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { ChevronRight, Star } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { WORKSPACES_TEST_IDS } from '../../workspaces.constants.ts';
import type { LogoColor, WorkspaceCard } from '../../workspaces.contracts.ts';

/** The workspace's logo colour as its tile (literal classes for Tailwind). */
const TILE_TONES: Readonly<Record<LogoColor, string>> = {
  sky: 'bg-tone-sky text-tone-sky-foreground',
  lavender: 'bg-tone-lavender text-tone-lavender-foreground',
  sage: 'bg-tone-sage text-tone-sage-foreground',
  peach: 'bg-tone-peach text-tone-peach-foreground',
  slate: 'bg-tone-slate text-tone-slate-foreground',
};

/** The picker's say in which workspace opens at sign-in. */
export interface DefaultChoice {
  /** The pinned workspace, or `null` for the workspace used last. */
  readonly pinnedId: string | null;
  /** Pin a workspace, or `null` to go back to the workspace used last. */
  readonly choose: (organizationId: string | null) => void;
}

/**
 * One workspace row (workspaces.md, Data display): the 46px initials tile in the
 * workspace colour, tilted −5° on odd rows and 4° on even ones, the name, "{n}
 * live automations" (D44), the role chip, "Paused" on a paused team (#77), then
 * the chevron. The whole row opens the workspace (the link's `after:` layer);
 * only the sign-in star (kept from the picker, two or more workspaces) sits
 * above it.
 */
export function WorkspaceRow({
  workspace,
  index,
  isActive,
  defaultChoice,
  onKeyDown,
}: Readonly<{
  workspace: WorkspaceCard;
  index: number;
  isActive: boolean;
  defaultChoice: DefaultChoice | null;
  /** The list's arrow-key movement between rows. */
  onKeyDown?: (event: KeyboardEvent<HTMLAnchorElement>) => void;
}>) {
  const { t } = useTranslation(AUTH_NS);
  const isDefault = defaultChoice?.pinnedId === workspace.id;
  const starLabel = t(
    isDefault
      ? AUTH_KEYS.organizationPicker.removeDefault
      : AUTH_KEYS.organizationPicker.makeDefault,
    { name: workspace.name },
  );
  return (
    <li
      className={cn(
        'bg-card border-border hover:bg-muted relative flex min-h-16 items-center gap-3 rounded-xl border p-2.5 pe-3 transition-colors duration-150',
        isActive && 'border-border-strong',
      )}
    >
      <Link
        {...organizationHome(workspace.slug)}
        onClick={() =>
          notify.success(t(AUTH_KEYS.organizationPicker.opened, { name: workspace.name }))
        }
        onKeyDown={onKeyDown}
        aria-current={isActive ? 'true' : undefined}
        data-workspace-row=""
        className="focus-visible:after:ring-ring flex min-w-0 flex-1 items-center gap-3 text-start outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-offset-2"
        data-testid={`organization-picker-option-${workspace.slug}`}
      >
        <span
          aria-hidden="true"
          className={cn(
            'font-heading grid size-11.5 flex-none place-items-center rounded-lg text-base font-extrabold',
            index % 2 === 0 ? '-rotate-5' : 'rotate-4',
            TILE_TONES[workspace.logoColor],
          )}
        >
          {personInitials(workspace.name)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span dir="auto" className="w-full truncate text-[15px] font-bold">
            {workspace.name}
          </span>
          <span className="text-muted-foreground flex flex-wrap items-center gap-2 text-[0.8125rem]">
            {t(AUTH_KEYS.organizationPicker.liveAutomations, {
              count: workspace.liveAutomations,
            })}
            {workspace.roleName ? (
              <RoleChip
                roleName={workspace.roleName}
                label={workspace.roleName}
                size="sm"
              />
            ) : null}
            {workspace.paused ? (
              <TonePill
                tone="neutral"
                size="sm"
                data-testid={WORKSPACES_TEST_IDS.paused(workspace.slug)}
              >
                {t(AUTH_KEYS.organizationPicker.paused)}
              </TonePill>
            ) : null}
          </span>
        </span>
      </Link>
      {defaultChoice ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-pressed={isDefault}
          aria-label={starLabel}
          title={starLabel}
          onClick={() => defaultChoice.choose(isDefault ? null : workspace.id)}
          className={cn(
            'relative z-10 shrink-0',
            isDefault ? 'text-primary' : 'text-muted-foreground',
          )}
          data-testid={`organization-picker-default-${workspace.slug}`}
        >
          <Star
            className={cn('size-4', isDefault && 'fill-current')}
            aria-hidden="true"
          />
        </Button>
      ) : null}
      <ChevronRight
        className="text-muted-foreground size-4 shrink-0 rtl:rotate-180"
        aria-hidden="true"
      />
    </li>
  );
}
