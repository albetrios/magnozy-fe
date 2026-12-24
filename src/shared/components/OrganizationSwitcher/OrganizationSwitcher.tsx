import { useNavigate } from '@tanstack/react-router';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { organizationPicker } from '@/lib/routes/index.ts';
import { cn } from '@/lib/utils.ts';
import { CountBadge } from '@/shared/components/Cells/CountBadge/index.ts';
import { personLetter } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';
import { CreateOrganizationDialog } from '@/shared/components/CreateOrganizationDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { useDeploymentFlags } from '@/shared/hooks/useDeploymentFlags/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { useSignInWorkspace } from '@/shared/hooks/useSignInWorkspace/index.ts';
import { Check, ChevronsUpDown, Plus } from '@/shared/icons/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import {
  resolveDeploymentMode,
  shouldAllowCreateTeam,
  shouldShowOrganizationSwitcher,
} from '@/shared/tenancy/deployment-mode.ts';
import type { OrganizationSummary } from '@/shared/tenancy/me-context.ts';
import { type MyInvitation, useMyInvitations } from '@/shared/tenancy/my-invitations.ts';
import { useMyOrganizationSummaries } from '@/shared/tenancy/my-organization-summaries.ts';

import { useOrganizationSwitch } from './use-organization-switch.ts';

interface OrganizationSwitcherProps {
  /** Extra classes for the trigger button. */
  className?: string;
  /** Dropdown alignment relative to the trigger. */
  align?: 'start' | 'end';
  /**
   * `submenu` renders the switcher as a row inside a parent dropdown — the
   * section-bar Account menu's "Switch workspace" — instead of its
   * own trigger and menu. It lists the workspaces only (no "Add"), and hides
   * when there is nothing to switch to.
   */
  presentation?: 'menu' | 'submenu';
  /** The submenu row's label (`presentation: 'submenu'`). */
  submenuLabel?: string;
  /** Called once a switch has landed — a parent menu closes itself. */
  onSwitched?: () => void;
}

function initialOf(name: string): string {
  return personLetter(name) || '?';
}

/**
 * What the trigger says about the active organization: its initial in a small
 * chip, then its name, on one line.
 */
function TriggerIdentity({ name }: { name: string }) {
  return (
    <>
      <span
        // `icon-chip`, not a bare `rounded`: the chip follows the radius and
        // shape axes (square under Sharp) like every other tile.
        data-slot="icon-chip"
        className="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center text-xs font-semibold"
      >
        {initialOf(name)}
      </span>
      <span className="min-w-0 flex-1 text-start">
        <span className="block truncate text-sm leading-5 font-medium">{name}</span>
      </span>
    </>
  );
}

/**
 * One organization in the menu: its initial — or a spinner while a switch to it is in flight —
 * name, slug, and a check on the active one.
 */
function OrganizationOption({
  org,
  isActive,
  isDefault,
  isSwitching,
  isDisabled,
  onChoose,
}: {
  org: OrganizationSummary;
  isActive: boolean;
  /** The workspace pinned to open at sign-in. */
  isDefault: boolean;
  isSwitching: boolean;
  isDisabled: boolean;
  onChoose: (org: OrganizationSummary) => void;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <DropdownMenuItem
      onSelect={(event) => {
        // Re-picking the active org is a no-op — let Radix close the menu.
        if (isActive) return;
        // Otherwise KEEP THE MENU OPEN. Radix closes on select, which is what
        // made a switch look like nothing at all: the menu vanished and the
        // screen sat unchanged for a round trip. Held open, this row is the
        // progress indicator — and a failure has somewhere to land other than a
        // screen the user has already been handed back.
        event.preventDefault();
        onChoose(org);
      }}
      disabled={isDisabled}
      data-testid={`organization-switcher-option-${org.slug ?? 'personal'}`}
      className="gap-2"
    >
      <span
        data-slot="icon-chip"
        className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center text-xs font-semibold"
      >
        {isSwitching ? (
          <Spinner data-testid="organization-switcher-option-spinner" />
        ) : (
          initialOf(org.name)
        )}
      </span>
      <span className="min-w-0 flex-1">
        {/* A long workspace name wraps rather than being cut; the slug stays one line. */}
        <span dir="auto" className="block text-sm font-medium break-words">
          {org.name}
        </span>
        {org.slug ? (
          <span className="text-muted-foreground block truncate text-xs">{org.slug}</span>
        ) : null}
      </span>
      {isDefault ? (
        <TonePill
          tone="neutral"
          size="sm"
          className="ms-auto shrink-0"
          data-testid={`organization-switcher-option-default-${org.slug ?? 'personal'}`}
        >
          {t(LAYOUT_KEYS.app.orgSwitcher.defaultBadge)}
        </TonePill>
      ) : null}
      {isActive ? (
        <Check
          className={cn('text-primary size-4 shrink-0', !isDefault && 'ms-auto')}
          aria-hidden
        />
      ) : null}
    </DropdownMenuItem>
  );
}

/**
 * One pending invitation in the menu: the workspace's initial and name, "Invited · <roles>".
 * Choosing it opens the organization picker, where it is accepted or declined.
 */
function InvitedOption({
  invitation,
  onChoose,
}: {
  invitation: MyInvitation;
  onChoose: () => void;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const { name } = invitation.organization;
  return (
    <DropdownMenuItem
      onSelect={onChoose}
      data-testid={`organization-switcher-invitation-${invitation.id}`}
      className="gap-2"
    >
      <span
        data-slot="icon-chip"
        className="bg-muted text-muted-foreground flex size-7 shrink-0 items-center justify-center text-xs font-semibold"
      >
        {initialOf(name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{name}</span>
        <span className="text-muted-foreground block truncate text-xs">
          {t(LAYOUT_KEYS.app.orgSwitcher.invitedRow, {
            roles: invitation.roleNames.join(', '),
          })}
        </span>
      </span>
    </DropdownMenuItem>
  );
}

/** The menu's body: the personal section (when there is one), the organizations, and "Add". */
function OrganizationMenuSections({
  personalOptions,
  teamOptions,
  invitedOptions,
  teamOnly,
  showCreateTeam,
  onCreate,
}: {
  personalOptions: ReactNode[];
  teamOptions: ReactNode[];
  /** The pending invitations, listed first so they are seen. */
  invitedOptions: ReactNode[];
  teamOnly: boolean;
  showCreateTeam: boolean;
  onCreate: () => void;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <>
      {invitedOptions.length > 0 ? (
        <>
          <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
            {t(LAYOUT_KEYS.app.orgSwitcher.invited)}
          </DropdownMenuLabel>
          {invitedOptions}
          <DropdownMenuSeparator />
        </>
      ) : null}
      {personalOptions.length > 0 ? (
        <>
          <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
            {t(LAYOUT_KEYS.app.orgSwitcher.personal)}
          </DropdownMenuLabel>
          {personalOptions}
          <DropdownMenuSeparator />
        </>
      ) : null}

      <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
        {teamOnly
          ? t(LAYOUT_KEYS.app.orgSwitcher.yourOrganizations)
          : t(LAYOUT_KEYS.app.orgSwitcher.organizations)}
      </DropdownMenuLabel>
      {teamOptions}
      {showCreateTeam ? (
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            onCreate();
          }}
          data-testid="organization-switcher-create"
        >
          <Plus className="me-2 h-4 w-4" />
          {t(LAYOUT_KEYS.app.orgSwitcher.addOrganization)}
        </DropdownMenuItem>
      ) : null}
    </>
  );
}

/** The switcher as a row inside a parent menu: its label, the active name, the list beside it. */
function OrganizationSubmenu({
  open,
  onOpenChange,
  label,
  activeName,
  busy,
  invitationCount,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string | undefined;
  activeName: string;
  busy: boolean;
  /** Pending invitations: a count beside the label while there are any. */
  invitationCount: number;
  children: ReactNode;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <DropdownMenuSub open={open} onOpenChange={onOpenChange}>
      <DropdownMenuSubTrigger
        className="text-body h-9 gap-2.5 rounded-lg px-2.5 font-medium"
        disabled={busy}
        aria-busy={busy}
        data-testid="organization-switcher-trigger"
        data-layout="submenu"
      >
        {/* The label keeps its width; the workspace name gives way to the invitation count. */}
        <span className="shrink-0 whitespace-nowrap">{label}</span>
        {invitationCount > 0 ? (
          <CountBadge
            count={invitationCount}
            srLabel={t(LAYOUT_KEYS.app.orgSwitcher.invitationCount, {
              count: invitationCount,
            })}
            data-testid="organization-switcher-invitation-count"
          />
        ) : null}
        <span className="text-muted-foreground text-caption ms-auto max-w-28 min-w-0 truncate">
          {activeName}
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-64">{children}</DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

/**
 * Active-organization switcher (dual-URL aware, FE-24). Lists the user's
 * organizations from `me/context`, split into **Personal** and **Organizations**
 * sections. Switching to a **team** org navigates to its home,
 * `/organization/$organizationSlug` (the org guard performs the
 * switch-on-navigation); switching to the **personal** org has no URL to drive
 * it, so it calls `switchToPersonal()` and lands on the `/organization` picker.
 */
/**
 * What both presentations read: whether the switcher shows at all, the
 * workspaces split into personal and team, the active one, and the switch.
 */
function useSwitcherModel(onSwitched: (() => void) | undefined) {
  const { t } = useTranslation(LAYOUT_NS);
  // A failed me/context used to pass in silence: the trigger just read "Select
  // organization" over an empty list, indistinguishable from a real empty
  // account (X-1). It now raises one toast carrying a Retry that refetches.
  // Deliberately NOT `throwOnError` — swapping the switcher for an error card
  // reflows the header around a control the user is mid-reach for; the toast
  // says the same thing without moving anything.
  const { data: ctx, isLoading } = useMeContext({ notifyOnError: true });
  const deploymentFlags = useDeploymentFlags();
  const orgs = useMyOrganizationSummaries().data ?? [];
  const visible = shouldShowOrganizationSwitcher(deploymentFlags);
  const invitations = useMyInvitations({ enabled: visible }).data ?? [];
  const navigate = useNavigate();
  const activeId = ctx?.activeOrganization?.id;
  const switching = useOrganizationSwitch({
    activeId,
    personalOrganizations: deploymentFlags.personalOrganizations,
    onSwitched,
  });
  const { switchingId, selectOrg } = switching;
  const { pinnedId } = useSignInWorkspace();

  const renderOrg = (org: OrganizationSummary) => (
    <OrganizationOption
      key={org.id}
      org={org}
      isActive={org.id === activeId}
      isDefault={org.id === pinnedId}
      isSwitching={switchingId === org.id}
      isDisabled={switchingId !== null && switchingId !== org.id}
      onChoose={selectOrg}
    />
  );

  const renderInvitation = (invitation: MyInvitation) => (
    <InvitedOption
      key={invitation.id}
      invitation={invitation}
      onChoose={() => {
        // Accept and Decline live on the picker; a parent menu closes on the way.
        onSwitched?.();
        void navigate(organizationPicker());
      }}
    />
  );

  return {
    ...switching,
    visible,
    invitations,
    renderInvitation,
    teamOnly: resolveDeploymentMode(deploymentFlags) === 'team-only',
    showCreateTeam: shouldAllowCreateTeam(deploymentFlags),
    personalOrgs: deploymentFlags.personalOrganizations
      ? orgs.filter((o) => o.type === 'PERSONAL')
      : [],
    teamOrgs: orgs.filter((o) => o.type === 'TEAM'),
    activeName:
      ctx?.activeOrganization?.name ?? t(LAYOUT_KEYS.app.orgSwitcher.selectPlaceholder),
    busy: isLoading || switchingId !== null,
    isLoading,
    renderOrg,
  };
}

/**
 * The switcher as a row of a parent menu (`presentation: 'submenu'`): the
 * workspaces beside it, no "Add", nothing at all with one workspace.
 */
function OrganizationSwitcherSubmenu({
  submenuLabel,
  onSwitched,
}: Pick<OrganizationSwitcherProps, 'submenuLabel' | 'onSwitched'>) {
  const model = useSwitcherModel(onSwitched);
  const workspaces = model.personalOrgs.length + model.teamOrgs.length;
  // Shown with somewhere to switch to — or an invitation to answer.
  if (!model.visible || (workspaces <= 1 && model.invitations.length === 0)) {
    return null;
  }
  return (
    <OrganizationSubmenu
      open={model.menuOpen}
      onOpenChange={model.setMenuOpen}
      label={submenuLabel}
      activeName={model.activeName}
      busy={model.busy}
      invitationCount={model.invitations.length}
    >
      <OrganizationMenuSections
        personalOptions={model.personalOrgs.map(model.renderOrg)}
        teamOptions={model.teamOrgs.map(model.renderOrg)}
        invitedOptions={model.invitations.map(model.renderInvitation)}
        teamOnly={model.teamOnly}
        showCreateTeam={false}
        onCreate={() => undefined}
      />
    </OrganizationSubmenu>
  );
}

/**
 * Active-organization switcher (dual-URL aware, FE-24). Lists the user's
 * organizations from `me/context`, split into **Personal** and **Organizations**
 * sections. Switching to a **team** org navigates to its home,
 * `/organization/$organizationSlug` (the org guard performs the
 * switch-on-navigation); switching to the **personal** org has no URL to drive
 * it, so it calls `switchToPersonal()` and lands on the `/organization` picker.
 */
export function OrganizationSwitcher({
  presentation,
  submenuLabel,
  ...menuProps
}: OrganizationSwitcherProps) {
  return presentation === 'submenu' ? (
    <OrganizationSwitcherSubmenu
      submenuLabel={submenuLabel}
      onSwitched={menuProps.onSwitched}
    />
  ) : (
    <OrganizationSwitcherMenu {...menuProps} />
  );
}

/** The switcher with its own trigger — a compact outlined field. */
function OrganizationSwitcherMenu({
  className,
  align = 'start',
  onSwitched,
}: Pick<OrganizationSwitcherProps, 'className' | 'align' | 'onSwitched'>) {
  const { t } = useTranslation(LAYOUT_NS);
  const [createOpen, setCreateOpen] = useState(false);
  const {
    visible,
    menuOpen,
    setMenuOpen,
    switchingId,
    isLoading,
    activeName,
    personalOrgs,
    teamOrgs,
    teamOnly,
    showCreateTeam,
    renderOrg,
    invitations,
    renderInvitation,
  } = useSwitcherModel(onSwitched);

  if (!visible) return null;

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={cn('h-9 min-w-0 justify-start gap-2', className)}
            disabled={isLoading || switchingId !== null}
            aria-busy={switchingId !== null}
            aria-label={t(LAYOUT_KEYS.app.orgSwitcher.triggerLabel, {
              name: activeName,
            })}
            data-testid="organization-switcher-trigger"
            data-layout="field"
          >
            <TriggerIdentity name={activeName} />
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={align}
          // Never narrower than the control that opened it: under a wide
          // trigger a fixed 16rem menu stopped short of its end edge.
          className="w-[max(16rem,var(--radix-dropdown-menu-trigger-width))]"
        >
          <OrganizationMenuSections
            personalOptions={personalOrgs.map(renderOrg)}
            teamOptions={teamOrgs.map(renderOrg)}
            invitedOptions={invitations.map(renderInvitation)}
            teamOnly={teamOnly}
            showCreateTeam={showCreateTeam}
            onCreate={() => setCreateOpen(true)}
          />
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateOrganizationDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}
