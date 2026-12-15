import type { TFunction } from 'i18next';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  isInvitationExpired,
  type Member,
  type RoleSummary,
} from '@/shared/api/organization-contracts.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  type RoleKey,
  roleLook,
} from '@/shared/components/SettingsModal/account/account-roles.ts';
import {
  ASSIGNABLE_ROLES,
  checkInvite,
  countByRole,
  filterPeople,
  initialsOf,
  type InviteCheck,
  parseInviteEmails,
  ROLE_ORDER,
  type RoleFilter,
} from '@/shared/components/SettingsModal/organization/members/members-logic.ts';
import {
  SettingsConfirm,
  SettingsEmpty,
  SettingsNote,
  SettingsPageBody,
  SettingsPageSection,
  SettingsTag,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useWorkspaceName } from '@/shared/components/SettingsModal/settings-heading.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import {
  useInviteMember,
  useResendInvitation,
  useRevokeInvitation,
} from '@/shared/hooks/useInvitations/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import {
  useMembers,
  useRemoveMember,
  useUpdateMember,
} from '@/shared/hooks/useMembers/index.ts';
import { usePlatformRoles } from '@/shared/hooks/useRoles/index.ts';
import { type AppIcon, Lock, Mail, Search, Send } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

const M = SETTINGS_KEYS.panels.members.page;
const ACTION_CLASS = 'min-h-10 rounded-md';
const DANGER_ACTION_CLASS =
  'border-destructive-border text-destructive hover:bg-destructive-tint min-h-10 rounded-md';

const ROLE_LABEL: Record<RoleKey, string> = {
  owner: M.roleOwner,
  admin: M.roleAdmin,
  editor: M.roleEditor,
  viewer: M.roleViewer,
};
const ROLE_LEGEND: Record<RoleKey, string> = {
  owner: M.legendOwner,
  admin: M.legendAdmin,
  editor: M.legendEditor,
  viewer: M.legendViewer,
};
const ROLE_HINT: Record<string, string> = {
  admin: M.hintAdmin,
  editor: M.hintEditor,
  viewer: M.hintViewer,
};
const ROLE_BAR: Record<RoleKey, string> = {
  owner: 'bg-tone-butter',
  admin: 'bg-tone-lavender',
  editor: 'bg-tone-mint',
  viewer: 'bg-tone-sky',
};

interface RoleIndex {
  keyOf: (member: Member) => RoleKey | null;
  idOf: (key: RoleKey) => string | null;
}

/** Member → fixed role (D17) by the role's system name; the owner flag wins. */
function useRoleIndex(roles: readonly RoleSummary[]): RoleIndex {
  return {
    keyOf: (member) =>
      member.isOwner
        ? 'owner'
        : roleLook(roles.find((role) => role.id === member.roleId)?.name).key,
    idOf: (key) => roles.find((role) => roleLook(role.name).key === key)?.id ?? null,
  };
}

/**
 * Settings › Members (L45; H:7687–7740): the team hero (faces, head, role bar and
 * legend), the Invite card (many emails, a role segment, a hint by role, "Send N
 * invites"), the people list (role chips with counts, Find a person, a role segment
 * per row with undo, Remove with a confirm, a lock note for you and the owner) and
 * "Waiting to join" cards (Send again / Cancel).
 */
export function OrganizationMembersPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const list = useMembers();
  const { roles } = usePlatformRoles();
  const index = useRoleIndex(roles);
  const joined = list.rows.filter((member) => member.status !== 'invited');
  const invited = list.rows.filter((member) => member.status === 'invited');
  const canCreate = useCan({
    permission: 'membership:create',
    teamOrganizationOnly: true,
  });
  const canReadRoles = useCan({ permission: 'role:read' });
  const canInvite = canCreate && canReadRoles;

  return (
    <div data-testid="settings-section-org-members">
      <SettingsSectionHeader section="members" />
      <SettingsPageBody>
        {list.isPending ? <PanelSkeleton testId="members-loading" /> : null}
        {list.isError ? (
          <div data-testid="members-error">
            <RetryError
              message={t(SETTINGS_KEYS.panels.members.loadFailed)}
              onRetry={() => {
                // A failed refetch lands in the query state, which the panel already shows.
                Promise.resolve(list.refetch()).catch(() => undefined);
              }}
              isRetrying={list.isFetching}
            />
          </div>
        ) : null}
        {list.isSuccess ? (
          <>
            <TeamHero joined={joined} waiting={invited.length} keyOf={index.keyOf} />
            {canInvite ? (
              <InviteCard
                existing={new Set(list.rows.map((member) => member.email.toLowerCase()))}
                idOf={index.idOf}
              />
            ) : (
              <SettingsNote>{t(M.readOnly)}</SettingsNote>
            )}
            <PeopleCard
              joined={joined}
              index={index}
              pending={
                invited.length > 0 ? (
                  <PendingInvites invited={invited} keyOf={index.keyOf} />
                ) : null
              }
            />
            {list.hasNextPage ? (
              <Button
                variant="outline"
                className="self-center rounded-md"
                onClick={() => list.fetchNextPage()}
                isLoading={list.isFetchingNextPage}
                data-testid="members-load-more"
              >
                {t(M.loadMore)}
              </Button>
            ) : null}
          </>
        ) : null}
      </SettingsPageBody>
    </div>
  );
}

function TeamHero({
  joined,
  waiting,
  keyOf,
}: {
  joined: readonly Member[];
  waiting: number;
  keyOf: RoleIndex['keyOf'];
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const workspace = useWorkspaceName();
  const counts = countByRole(joined, keyOf);
  // One segment per person, grouped by role — the bar is proportional without inline sizes.
  const segments = ROLE_ORDER.flatMap((key) =>
    Array.from({ length: counts[key] }, (_, i) => ({ key, id: `${key}-${i}` })),
  );
  return (
    <section
      className="bg-foreground text-background relative overflow-hidden rounded-xl px-6 py-5 max-md:px-4"
      data-testid="members-hero"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex ps-3" aria-hidden="true">
          {joined.slice(0, 5).map((member, i) => (
            <span
              key={member.id}
              className={cn(
                'border-foreground font-heading -ms-3 inline-flex size-14 items-center justify-center rounded-xl border-3 text-[1.3125rem] font-extrabold max-md:size-12',
                settingsTileTone(i),
                i % 2 ? 'rotate-5' : '-rotate-5',
              )}
            >
              {initialsOf(member.name, member.email)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-[1_1_14rem]">
          <p className="font-heading text-xl font-extrabold tracking-[-0.02em]">
            {t(M.heroHead, { count: joined.length, workspace })}
          </p>
          <p className="text-background/70 mt-1 text-[0.875rem]">
            {waiting > 0 ? t(M.heroWaiting, { count: waiting }) : t(M.heroNobody)}
          </p>
        </div>
      </div>
      <div
        data-slot="pill"
        aria-hidden="true"
        className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full"
      >
        {segments.map((segment) => (
          <span
            key={segment.id}
            className={cn(
              'flex-1 transition-[flex-grow] duration-400',
              ROLE_BAR[segment.key],
            )}
          />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem]">
        {ROLE_ORDER.filter((key) => counts[key] > 0).map((key) => (
          <li key={key} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn('size-2.5 rounded-full', ROLE_BAR[key])}
            />
            {t(ROLE_LEGEND[key], { count: counts[key] })}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One segmented role control (H:7693): Admin / Editor / Viewer with their icons. */
function RoleSegment({
  value,
  onPick,
  label,
  big = false,
  testId,
}: {
  value: RoleKey | null;
  onPick: (key: RoleKey) => void;
  label: string;
  big?: boolean;
  testId: string;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <fieldset
      aria-label={label}
      className={cn(
        'm-0 min-w-auto border-0 p-0',
        'bg-card border-border inline-flex gap-0.5 rounded-md border p-0.5',
        big &&
          'max-md:flex max-md:w-full max-md:[&>button]:flex-1 max-md:[&>button]:justify-center',
      )}
      data-testid={testId}
    >
      {ASSIGNABLE_ROLES.map((key) => {
        const on = value === key;
        const look = roleLook(key);
        const Icon = look.icon;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            onClick={() => !on && onPick(key)}
            data-testid={`${testId}-${key}`}
            className={cn(
              'inline-flex min-h-8 items-center gap-1.5 rounded-sm text-[0.8125rem] whitespace-nowrap transition-colors max-md:min-h-10',
              big ? 'px-3' : 'px-2',
              on
                ? cn(settingsTileTone(look.tone), 'font-bold')
                : 'text-muted-foreground hover:text-foreground font-semibold',
            )}
          >
            <Icon className="size-3.25" aria-hidden />
            {t(ROLE_LABEL[key])}
          </button>
        );
      })}
    </fieldset>
  );
}

function inviteError(t: TFunction, check: InviteCheck | null) {
  if (!check) return null;
  if (check.kind === 'invalid') {
    return t(M.invalid, { count: check.emails.length, emails: check.emails.join(', ') });
  }
  if (check.kind === 'taken') {
    return t(M.taken, { count: check.emails.length, emails: check.emails.join(', ') });
  }
  if (check.kind === 'tooMany') return t(M.tooMany, { max: check.max });
  return null;
}

function InviteCard({
  existing,
  idOf,
}: {
  existing: ReadonlySet<string>;
  idOf: RoleIndex['idOf'];
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const invite = useInviteMember({ suppressSuccessToast: true, notifyOnError: false });
  const [draft, setDraft] = useState('');
  const [role, setRole] = useState<RoleKey>('editor');
  const [check, setCheck] = useState<InviteCheck | null>(null);
  const [sending, setSending] = useState(false);
  const count = new Set(parseInviteEmails(draft)).size;
  const error = inviteError(t, check);

  const send = async () => {
    const result = checkInvite(draft, existing);
    setCheck(result);
    const roleId = idOf(role);
    if (result.kind !== 'ok' || !roleId || sending) return;
    setSending(true);
    const failed: string[] = [];
    // One email per request through the shared invite (its idempotency key per call).
    for (const email of result.emails) {
      try {
        await invite.mutateAsync({ email, roleIds: [roleId] });
      } catch {
        failed.push(email);
      }
    }
    setSending(false);
    const sent = result.emails.length - failed.length;
    if (failed.length > 0) notify.error(t(M.someFailed, { emails: failed.join(', ') }));
    if (sent === 1 && failed.length === 0) {
      notify.success(t(M.sentOne, { email: result.emails[0] }));
    } else if (sent > 0) {
      notify.success(t(M.sentMany, { count: sent }));
    }
    setDraft(failed.join(', '));
    setCheck(null);
  };

  return (
    <SettingsPageSection
      title={t(M.inviteTitle)}
      description={t(M.inviteDescription)}
      data-testid="members-invite"
    >
      <form
        className="mt-3.5 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label htmlFor="members-invite-emails" className="sr-only">
          {t(M.inviteLabel)}
        </label>
        <div className="flex flex-wrap gap-2.5">
          <Input
            id="members-invite-emails"
            type="text"
            inputMode="email"
            autoComplete="off"
            dir="ltr"
            value={draft}
            placeholder={t(M.invitePlaceholder)}
            onChange={(event) => {
              setDraft(event.target.value);
              setCheck(null);
            }}
            aria-invalid={error !== null}
            aria-describedby="members-invite-hint"
            className="min-h-10 flex-[1_1_16rem]"
            data-testid="members-invite-emails"
          />
          {/* Emails, the role and Send share one row, wrapping on narrow widths, as the design draws it. */}
          <RoleSegment
            value={role}
            onPick={setRole}
            label={t(M.inviteRoleLabel)}
            big
            testId="members-invite-role"
          />
          <Button
            type="submit"
            className="min-h-10 rounded-md max-md:w-full"
            disabled={count === 0}
            isLoading={sending}
            data-testid="members-invite-send"
          >
            {sending ? null : <Send data-icon="inline-start" />}
            {t(M.send, { count: Math.max(count, 1) })}
          </Button>
        </div>
        <p
          id="members-invite-hint"
          aria-live="polite"
          className={cn(
            'text-[0.8125rem]',
            error ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {error ?? t(ROLE_HINT[role] ?? M.hintEditor)}
        </p>
      </form>
    </SettingsPageSection>
  );
}

function PeopleCard({
  joined,
  index,
  pending,
}: {
  joined: readonly Member[];
  index: RoleIndex;
  /** "Waiting to join", inside the same card as the design draws it. */
  pending: ReactNode;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const [filter, setFilter] = useState<RoleFilter>('all');
  const [query, setQuery] = useState('');
  const counts = countByRole(joined, index.keyOf);
  const shown = filterPeople(joined, filter, query, index.keyOf);
  const chips: { key: RoleFilter; label: string; count: number; icon?: AppIcon }[] = [
    { key: 'all', label: t(M.all), count: joined.length },
    ...ROLE_ORDER.map((key) => ({
      key,
      label: t(ROLE_LABEL[key]),
      count: counts[key],
      icon: roleLook(key).icon,
    })),
  ];
  const emptyText = query.trim()
    ? t(M.emptyQuery, { query: query.trim() })
    : t(M.emptyRole);

  return (
    <SettingsPageSection aria-label={t(M.listTitle)} data-testid="members-list">
      <div className="flex flex-wrap items-center gap-2">
        <fieldset
          aria-label={t(M.filterLabel)}
          // One row that scrolls sideways on a phone (H:1571); from md it shrinks and
          // wraps its own chips so the search stays on the same line (md: filters left,
          // search flex 1 1 150px, min 140px).
          className="m-0 flex min-w-0 flex-[0_1_auto] flex-wrap gap-1.5 border-0 p-0 max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:[scrollbar-width:none] max-md:flex-nowrap max-md:overflow-x-auto max-md:px-4"
        >
          {chips.map((chip) => {
            const on = chip.key === filter;
            const ChipIcon = chip.icon;
            return (
              <button
                key={chip.key}
                type="button"
                aria-pressed={on}
                data-slot="pill"
                onClick={() => setFilter(chip.key)}
                data-testid={`members-filter-${chip.key}`}
                className={cn(
                  'inline-flex min-h-8 items-center gap-1.5 rounded-full border-[1.5px] px-3 text-[0.8125rem] font-semibold whitespace-nowrap',
                  on
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border hover:bg-muted',
                )}
              >
                {ChipIcon ? <ChipIcon className="size-3.25" aria-hidden /> : null}
                {chip.label}
                <span
                  data-slot="pill"
                  className={cn(
                    'min-w-5 rounded-full px-1 text-center font-mono text-[0.6875rem] leading-4.5',
                    on ? 'bg-primary-foreground/20' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </fieldset>
        <div className="relative ms-auto min-w-35 flex-[1_1_9.375rem] max-md:flex-[1_1_100%] md:max-w-60">
          <Search
            className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t(M.searchLabel)}
            aria-label={t(M.searchLabel)}
            className="min-h-10 ps-9"
            data-testid="members-search"
          />
        </div>
      </div>
      {shown.length === 0 ? (
        <SettingsEmpty data-testid="members-empty">{emptyText}</SettingsEmpty>
      ) : (
        <ul className="mt-2">
          {shown.map((member, i) => (
            <PersonRow key={member.id} member={member} index={index} position={i} />
          ))}
        </ul>
      )}
      {pending}
    </SettingsPageSection>
  );
}

function PersonRow({
  member,
  index,
  position,
}: {
  member: Member;
  index: RoleIndex;
  position: number;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  const { data: meContext } = useMeContext();
  const update = useUpdateMember({ suppressSuccessToast: true });
  const remove = useRemoveMember({ suppressSuccessToast: true });
  const canUpdate = useCan({ permission: 'membership:update' });
  const canDelete = useCan({
    permission: 'membership:delete',
    teamOrganizationOnly: true,
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const key = index.keyOf(member);
  const isYou = member.userId === meContext?.user.id;
  const editable = !member.isOwner && !isYou;
  let lockNote: string | null = null;
  if (isYou) lockNote = t(M.lockSelf);
  else if (member.isOwner) lockNote = t(M.lockOwner);

  /** Puts the member's roles back as they were before a change (the toast's Undo). */
  const restoreRoles = (previous: typeof member.roleIds) =>
    update.mutate(
      { membershipId: member.id, change: { roleIds: previous } },
      { onSuccess: () => notify.info(t(M.changeUndone)) },
    );

  const setRole = (next: RoleKey) => {
    const roleId = index.idOf(next);
    if (!roleId) return;
    const previous = member.roleIds;
    update.mutate(
      { membershipId: member.id, change: { roleIds: [roleId] } },
      {
        onSuccess: () =>
          notify.undo(
            t(M.roleChanged, { name: member.name, role: t(ROLE_LABEL[next]) }),
            { onUndo: () => restoreRoles(previous) },
          ),
      },
    );
  };

  const look = roleLook(key);
  return (
    <li
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2.5 py-3.5',
        position > 0 && 'border-muted border-t',
      )}
      data-testid="members-row"
    >
      <span
        aria-hidden="true"
        className={cn(
          'font-heading inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-[0.875rem] font-extrabold',
          settingsTileTone(position + 1),
          position % 2 ? 'rotate-4' : '-rotate-5',
        )}
      >
        {initialsOf(member.name, member.email)}
      </span>
      <span className="flex min-w-0 flex-[1_1_12rem] flex-col">
        <span className="flex flex-wrap items-center gap-1.5">
          <span dir="auto" className="truncate text-[0.9375rem] font-semibold">
            {member.name}
          </span>
          {member.isOwner ? (
            <SettingsTag tone={settingsTileTone(look.tone)} icon={look.icon}>
              {t(M.roleOwner)}
            </SettingsTag>
          ) : null}
          {isYou ? <SettingsTag>{t(M.you)}</SettingsTag> : null}
        </span>
        <span className="text-muted-foreground truncate text-[0.8125rem]">
          <span dir="ltr">{member.email}</span>
          {member.joinedAt
            ? ` · ${t(M.joined, { date: formatDate(member.joinedAt, { dateStyle: 'medium' }) })}`
            : null}
        </span>
      </span>
      <PersonActions
        member={member}
        roleKey={key}
        editable={editable}
        canUpdate={canUpdate}
        canDelete={canDelete}
        lockNote={lockNote}
        onRole={setRole}
        onRemove={() => setConfirmOpen(true)}
      />
      <SettingsConfirm
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t(M.removeTitle, { name: member.name })}
        body={t(M.removeBody)}
        primaryLabel={t(M.remove)}
        danger
        onPrimary={async () => {
          await remove.mutateAsync({ membershipId: member.id, reason: 'not_needed' });
          setConfirmOpen(false);
          notify.success(t(M.removed, { name: member.name }));
        }}
        secondaryLabel={t(M.cancel)}
        testId="members-remove-confirm"
      />
    </li>
  );
}

/** A row's end: the role segment and Remove, the lock note, or the read-only role. */
function PersonActions({
  member,
  roleKey,
  editable,
  canUpdate,
  canDelete,
  lockNote,
  onRole,
  onRemove,
}: {
  member: Member;
  roleKey: RoleKey | null;
  editable: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  lockNote: string | null;
  onRole: (key: RoleKey) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const look = roleLook(roleKey);
  return (
    <>
      {editable && canUpdate ? (
        <div className="flex flex-wrap items-center gap-2 max-md:ps-13">
          <RoleSegment
            value={roleKey}
            onPick={onRole}
            label={t(M.roleFor, { name: member.name })}
            testId={`members-role-${member.id}`}
          />
          {canDelete ? (
            <Button
              variant="outline"
              className={DANGER_ACTION_CLASS}
              aria-label={t(M.removeAria, { name: member.name })}
              onClick={onRemove}
              data-testid={`members-remove-${member.id}`}
            >
              {t(M.remove)}
            </Button>
          ) : null}
        </div>
      ) : null}
      {lockNote ? (
        <span className="text-muted-foreground inline-flex items-center gap-1.5 text-[0.8125rem] max-md:ps-13">
          <Lock className="size-3.5" aria-hidden />
          {lockNote}
        </span>
      ) : null}
      {!editable || canUpdate ? null : (
        <SettingsTag tone={settingsTileTone(look.tone)} icon={look.icon}>
          {roleKey ? t(ROLE_LABEL[roleKey]) : ''}
        </SettingsTag>
      )}
    </>
  );
}

function PendingInvites({
  invited,
  keyOf,
}: {
  invited: readonly Member[];
  keyOf: RoleIndex['keyOf'];
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  const resend = useResendInvitation();
  const revoke = useRevokeInvitation();
  // Each its own magnozy-be code: resending is `membership:update` (an expired link too —
  // magnozy-be sends a fresh one), cancelling is `membership:delete`.
  const canResend = useCan({ permission: 'membership:update' });
  const canCancel = useCan({
    permission: 'membership:delete',
    teamOrganizationOnly: true,
  });
  const [cancelling, setCancelling] = useState<Member | null>(null);

  /** An expired link says so — a resend sends a fresh one (magnozy-be T11). */
  const inviteExpiryText = (invitation: NonNullable<Member['invitation']>) =>
    isInvitationExpired(invitation)
      ? t(SETTINGS_KEYS.panels.members.inviteExpired)
      : t(M.pendingSub, {
          date: formatDate(invitation.expiresAt, { dateStyle: 'medium' }),
        });

  return (
    <section
      aria-labelledby="members-pending-head"
      className="border-muted mt-2 border-t pt-4"
      data-testid="members-pending"
    >
      <h3
        id="members-pending-head"
        className="text-muted-foreground mb-2.5 font-mono text-[0.75rem] tracking-[0.08em] uppercase"
      >
        {t(M.pendingHead, { count: invited.length })}
      </h3>
      <ul className="flex flex-col gap-2.5">
        {invited.map((member) => {
          const look = roleLook(keyOf(member));
          const key = keyOf(member);
          return (
            <li
              key={member.id}
              className="border-border flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-xl border-[1.5px] border-dashed px-4 py-3"
              data-testid="members-pending-row"
            >
              <span className="bg-muted text-muted-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-md">
                <Mail className="size-4.25" aria-hidden />
              </span>
              <span className="flex min-w-0 flex-[1_1_12rem] flex-col">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span dir="ltr" className="truncate text-[0.9375rem] font-semibold">
                    {member.email}
                  </span>
                  {key ? (
                    <SettingsTag tone={settingsTileTone(look.tone)} icon={look.icon}>
                      {t(ROLE_LABEL[key])}
                    </SettingsTag>
                  ) : null}
                </span>
                {member.invitation ? (
                  <span
                    className={cn(
                      'text-[0.8125rem]',
                      isInvitationExpired(member.invitation)
                        ? 'text-destructive'
                        : 'text-muted-foreground',
                    )}
                    data-testid={`members-invite-expiry-${member.id}`}
                  >
                    {inviteExpiryText(member.invitation)}
                  </span>
                ) : null}
              </span>
              {canResend || canCancel ? (
                <span className="flex gap-2 max-md:w-full max-md:ps-12">
                  {canResend ? (
                    <Button
                      variant="outline"
                      className={ACTION_CLASS}
                      aria-label={t(M.resendAria, { email: member.email })}
                      onClick={() => resend.mutate(member.id)}
                      data-testid={`members-resend-${member.id}`}
                    >
                      {t(M.resend)}
                    </Button>
                  ) : null}
                  {canCancel ? (
                    <Button
                      variant="outline"
                      className={DANGER_ACTION_CLASS}
                      aria-label={t(M.cancelInviteAria, { email: member.email })}
                      onClick={() => setCancelling(member)}
                      data-testid={`members-cancel-invite-${member.id}`}
                    >
                      {t(M.cancelInvite)}
                    </Button>
                  ) : null}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      <SettingsConfirm
        open={cancelling !== null}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={t(M.cancelInviteTitle, { email: cancelling?.email ?? '' })}
        body={t(M.cancelInviteBody)}
        primaryLabel={t(M.cancelInviteConfirm)}
        danger
        onPrimary={async () => {
          if (!cancelling) return;
          await revoke.mutateAsync(cancelling.id);
          setCancelling(null);
        }}
        secondaryLabel={t(M.keepInvite)}
        testId="members-cancel-invite-confirm"
      />
    </section>
  );
}
