import { useNavigate } from '@tanstack/react-router';
import type * as React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  PersonAvatar,
  personInitials,
} from '@/shared/components/Cells/PersonAvatar/index.ts';
import { useOrganizationSwitch } from '@/shared/components/OrganizationSwitcher/index.ts';
import { ResponsivePopover } from '@/shared/components/ResponsivePopover/index.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useDeploymentFlags } from '@/shared/hooks/useDeploymentFlags/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import {
  Building,
  Check,
  ChevronDown,
  CreditCard,
  InstagramGlyph,
  LinkIcon,
  Plus,
  Users,
} from '@/shared/icons/index.ts';
import { PlanCard } from '@/shared/layouts/AppLayout/components/PlanCard/index.ts';
import {
  ShellMenuDivider,
  ShellMenuItem,
} from '@/shared/layouts/AppLayout/components/ShellMenuItem/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import {
  useChannelAccountStore,
  useCurrentChannelAccountId,
} from '@/shared/store/useChannelAccountStore/index.ts';
import { shouldShowOrganizationSwitcher } from '@/shared/tenancy/deployment-mode.ts';
import type { OrganizationSummary } from '@/shared/tenancy/me-context.ts';
import { type MyInvitation, useMyInvitations } from '@/shared/tenancy/my-invitations.ts';
import { useMyOrganizationSummaries } from '@/shared/tenancy/my-organization-summaries.ts';

import { type IdentityAccount, resolveIdentity } from './identity-model.ts';

const keys = LAYOUT_KEYS.app.shell;

/** The small caps group label ("WORKSPACES 3"), DM Mono 10.5 (H:1814). */
function GroupLabel({ label, count }: { label: string; count?: number }) {
  return (
    <div className="text-muted-foreground text-micro flex items-center justify-between gap-2 px-2 pt-2 pb-1.5 font-mono font-medium tracking-[0.08em] uppercase">
      <span>{label}</span>
      {count === undefined ? null : <span>{count}</span>}
    </div>
  );
}

/** A workspace row: its tile, its name, and the current pill or a spinner. */
function WorkspaceRow({
  org,
  current,
  switching,
  disabled,
  onChoose,
}: {
  org: OrganizationSummary;
  current: boolean;
  switching: boolean;
  disabled: boolean;
  onChoose: (org: OrganizationSummary) => void;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      aria-current={current ? 'true' : undefined}
      disabled={disabled}
      onClick={() => onChoose(org)}
      data-testid={`identity-workspace-${org.slug ?? org.id}`}
      className="hover:bg-muted focus-visible:bg-muted flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-start disabled:cursor-not-allowed disabled:opacity-60"
    >
      <PersonAvatar initials={personInitials(org.name)} tone="lavender" size="header" />
      <span dir="auto" className="text-body min-w-0 flex-1 truncate font-semibold">
        {org.type === 'PERSONAL' ? t(LAYOUT_KEYS.app.orgSwitcher.personal) : org.name}
      </span>
      {switching ? <Spinner className="size-4" /> : null}
      {current ? (
        <span
          data-slot="pill"
          className="bg-accent text-accent-foreground text-micro flex-none rounded-full px-2 py-0.5 font-semibold"
        >
          {t(keys.current)}
        </span>
      ) : null}
    </button>
  );
}

/**
 * The current workspace's Instagram accounts as radio rows (H:1823–1826): `@handle`, its state
 * ("Connected" or "Needs reconnecting", with a live or danger dot) and a check on the current
 * one. Choosing one is this device's pick for the workspace (D26).
 */
function AccountRows({
  organizationId,
  accounts,
  selectedId,
  onChosen,
}: {
  organizationId: string;
  accounts: readonly IdentityAccount[];
  selectedId: string | undefined;
  onChosen: () => void;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const selectAccount = useChannelAccountStore((state) => state.selectAccount);
  return (
    <div
      role="group"
      aria-label={t(keys.accountsGroup)}
      className="flex max-h-73 flex-col overflow-y-auto p-0.5"
    >
      {accounts.map((account) => (
        <button
          key={account.id}
          type="button"
          role="menuitemradio"
          tabIndex={-1}
          aria-checked={account.id === selectedId}
          onClick={() => {
            selectAccount(organizationId, account.id);
            onChosen();
          }}
          data-testid={`identity-account-${account.id}`}
          className="hover:bg-muted focus-visible:bg-muted flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-start"
        >
          <span className="bg-channel-instagram text-primary-foreground flex size-8 flex-none items-center justify-center rounded-md">
            <InstagramGlyph className="size-4" aria-hidden />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span dir="auto" className="text-body truncate font-semibold">
              @{account.handle}
            </span>
            <span className="text-muted-foreground text-caption truncate">
              {t(
                account.needsReconnect
                  ? keys.accountNeedsReconnect
                  : keys.accountConnected,
              )}
            </span>
          </span>
          <span
            aria-hidden
            className={cn(
              'size-2 flex-none rounded-full',
              account.needsReconnect ? 'bg-destructive' : 'bg-success',
            )}
          />
          {account.id === selectedId ? (
            <Check className="text-foreground size-4 flex-none" aria-hidden />
          ) : (
            <span aria-hidden className="size-4 flex-none" />
          )}
        </button>
      ))}
    </div>
  );
}

/** The identity button: the account (or workspace) avatar with the workspace tile peeking behind it. */
function IdentityTrigger({
  title,
  subLine,
  withAccount,
  showChevron,
  invitationCount,
  ...props
}: React.ComponentProps<'button'> & {
  title: string;
  subLine: string | null;
  withAccount: boolean;
  showChevron: boolean;
  invitationCount: number;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <button
      type="button"
      data-testid="identity-button"
      className="group hover:bg-muted flex h-12 min-w-0 cursor-pointer items-center gap-2.5 rounded-md ps-1 pe-2 transition-colors md:h-11"
      {...props}
    >
      {/* The workspace tile peeks behind the avatar (rotated −12°, H:1800). */}
      <span className="relative flex size-9 flex-none">
        <span
          aria-hidden
          className="bg-tone-lavender absolute inset-0 -translate-x-1 -translate-y-1 -rotate-12 rounded-md transition-transform duration-180 group-hover:-translate-x-1.5 group-hover:-translate-y-1.5 group-hover:-rotate-16 rtl:translate-x-1 rtl:rotate-12"
        />
        <PersonAvatar
          initials={personInitials(title)}
          tone="mint"
          size="header"
          className="relative"
        />
        {withAccount ? (
          <span
            aria-hidden
            data-slot="pill"
            className="bg-channel-instagram text-primary-foreground border-card absolute -end-1 -bottom-1 flex size-4.25 items-center justify-center rounded-full border-2"
          >
            <InstagramGlyph className="size-2.5" />
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-col text-start">
        <span dir="auto" className="text-body truncate leading-5 font-bold">
          {title}
        </span>
        {subLine ? (
          <span className="text-muted-foreground text-caption truncate leading-4">
            {subLine}
          </span>
        ) : null}
        {/* Named by what it shows, then what it does: an aria-label over the shown
            text would hide the avatar's initials from it (WCAG 2.5.3). */}
        <span className="sr-only">
          {' · '}
          {t(keys.identityHint)}
        </span>
      </span>
      {showChevron ? (
        <span className="relative flex flex-none">
          <ChevronDown className="text-muted-foreground size-4" aria-hidden />
          {invitationCount > 0 ? (
            <span
              data-testid="identity-invitation-dot"
              className="bg-destructive absolute -end-0.5 -top-0.5 size-2 rounded-full"
            >
              <span className="sr-only">
                {t(LAYOUT_KEYS.app.orgSwitcher.invitationCount, {
                  count: invitationCount,
                })}
              </span>
            </span>
          ) : null}
        </span>
      ) : null}
    </button>
  );
}

/** A pending invitation: the organization, and View (answered on the picker). */
function InvitationRow({
  invitation,
  onView,
}: {
  invitation: MyInvitation;
  onView: () => void;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <div
      data-testid={`identity-invitation-${invitation.id}`}
      className="bg-tone-butter/30 mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg px-3 py-2"
    >
      <PersonAvatar
        initials={personInitials(invitation.organization.name)}
        tone="butter"
        size="header"
      />
      <span dir="auto" className="text-body min-w-0 flex-1 truncate font-semibold">
        {t(keys.invitedTo, { name: invitation.organization.name })}
      </span>
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        onClick={onView}
        data-slot="pill"
        className="bg-primary text-primary-foreground text-caption min-h-8 cursor-pointer rounded-full px-3 font-semibold"
      >
        {t(keys.viewInvitation)}
      </button>
    </div>
  );
}

/**
 * A team workspace's rows: the plan card, then settings, members, billing ("Owners only" without
 * `subscription:manage`) and Connected accounts (with how many, for `channel-account:read`).
 */
function WorkspaceRows({
  run,
  accountCount,
}: {
  run: (action: () => void) => () => void;
  accountCount: number;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const { formatNumber } = useLocaleFormat();
  const navigate = useNavigate();
  const canManageBilling = useCan({ permission: 'subscription:manage' });
  const canSeeAccounts = useCan({
    permission: 'channel-account:read',
    teamOrganizationOnly: true,
  });
  const openSettings = (hash: string) => void navigate({ to: '.', hash });
  return (
    <>
      <ShellMenuDivider />
      <PlanCard
        onOpenBilling={run(() => openSettings(settingsHash('organization', 'billing')))}
      />
      <ShellMenuItem
        icon={Building}
        label={t(keys.workspaceSettings)}
        testId="identity-workspace-settings"
        onSelect={run(() => openSettings(settingsHash('organization', 'general')))}
      />
      <ShellMenuItem
        icon={Users}
        label={t(keys.members)}
        testId="identity-members"
        onSelect={run(() => openSettings(settingsHash('organization', 'members')))}
      />
      <ShellMenuItem
        icon={CreditCard}
        label={t(keys.billing)}
        testId="account-menu-billing"
        disabled={!canManageBilling}
        note={canManageBilling ? undefined : t(keys.ownersOnly)}
        onSelect={run(() => openSettings(settingsHash('organization', 'billing')))}
      />
      {canSeeAccounts ? (
        <ShellMenuItem
          icon={LinkIcon}
          label={t(keys.connectedAccounts)}
          testId="identity-connected-accounts"
          note={accountCount > 0 ? formatNumber(accountCount) : undefined}
          onSelect={run(() =>
            openSettings(settingsHash('organization', 'connected-accounts')),
          )}
        />
      ) : null}
    </>
  );
}

/** What the identity menu reads: the workspaces, invitations and the switch. */
function useIdentityModel(onSwitched: () => void) {
  const { data: ctx } = useMeContext({ notifyOnError: false });
  const deploymentFlags = useDeploymentFlags();
  const switchable = shouldShowOrganizationSwitcher(deploymentFlags);
  const orgs = useMyOrganizationSummaries().data ?? [];
  const invitations = useMyInvitations({ enabled: switchable }).data ?? [];
  const active = ctx?.activeOrganization ?? null;
  const { switchingId, selectOrg } = useOrganizationSwitch({
    activeId: active?.id,
    personalOrganizations: deploymentFlags.personalOrganizations,
    onSwitched,
  });
  const workspaces = orgs.filter(
    (org) => org.type === 'TEAM' || deploymentFlags.personalOrganizations,
  );
  return {
    active,
    switchable,
    invitations: switchable ? invitations : [],
    workspaces,
    others: switchable ? workspaces.filter((org) => org.id !== active?.id) : [],
    switchingId,
    selectOrg,
  };
}

/** The account the bar shows: the one passed in, else the device's pick, else the first. */
function useSelectedAccountId(
  accounts: readonly IdentityAccount[],
  currentAccountId: string | null | undefined,
  organizationId: string | undefined,
): string | undefined {
  const deviceAccountId = useCurrentChannelAccountId(organizationId ?? '');
  return currentAccountId ?? deviceAccountId ?? accounts[0]?.id;
}

/**
 * The identity button (top left) and its menu — where you're working: the
 * workspace and its Instagram accounts (a pick is per device, D26), the other
 * workspaces and pending invitations, Create workspace (→ `/onboarding`,
 * D29), then the plan card and the workspace rows (settings, members,
 * billing — "Owners only" for others — and connected accounts). A 340px popover from `md`, the "Where you're working" sheet on
 * a phone (H:3074). The switch is {@link useOrganizationSwitch}'s: single
 * flight, the switch overlay, a toasted failure.
 */
export function IdentityMenu({
  accounts = [],
  currentAccountId,
}: {
  /** The workspace's connected Instagram accounts (`useChannelAccounts`, via the top bar). */
  accounts?: readonly IdentityAccount[];
  /** The account the top bar shows; defaults to the device's choice or the first. */
  currentAccountId?: string | null;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const model = useIdentityModel(() => setOpen(false));
  const { active } = model;
  const selectedId = useSelectedAccountId(accounts, currentAccountId, active?.id);
  const workspaceName = active?.name ?? t(LAYOUT_KEYS.app.orgSwitcher.selectPlaceholder);
  const shown = resolveIdentity(accounts, selectedId, workspaceName);
  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  return (
    <ResponsivePopover
      open={open}
      onOpenChange={setOpen}
      align="start"
      label={t(keys.identityMenu)}
      sheetTitle={t(keys.identitySheet)}
      className="w-85 rounded-xl"
      testId="identity-menu"
      menu
      trigger={
        <IdentityTrigger
          title={shown.title}
          subLine={shown.subLine}
          withAccount={shown.account !== null}
          showChevron={model.others.length > 0 || model.invitations.length > 0}
          invitationCount={model.invitations.length}
        />
      }
    >
      {model.switchable ? (
        <GroupLabel label={t(keys.workspaces)} count={model.workspaces.length} />
      ) : null}
      {active ? (
        <WorkspaceRow
          org={active}
          current
          switching={false}
          disabled={false}
          onChoose={() => setOpen(false)}
        />
      ) : null}
      {active && accounts.length > 0 ? (
        <AccountRows
          organizationId={active.id}
          accounts={accounts}
          selectedId={selectedId}
          onChosen={() => setOpen(false)}
        />
      ) : null}
      {model.others.map((org) => (
        <WorkspaceRow
          key={org.id}
          org={org}
          current={false}
          switching={model.switchingId === org.id}
          disabled={model.switchingId !== null && model.switchingId !== org.id}
          onChoose={model.selectOrg}
        />
      ))}
      {model.invitations.map((invitation) => (
        <InvitationRow
          key={invitation.id}
          invitation={invitation}
          onView={run(() => void navigate({ to: '/organization' }))}
        />
      ))}
      {model.switchable ? (
        <ShellMenuItem
          icon={Plus}
          label={t(keys.createWorkspace)}
          testId="identity-create-workspace"
          onSelect={run(() => void navigate({ to: '/onboarding' }))}
        />
      ) : null}
      {active?.type === 'TEAM' ? (
        <WorkspaceRows run={run} accountCount={accounts.length} />
      ) : null}
    </ResponsivePopover>
  );
}
