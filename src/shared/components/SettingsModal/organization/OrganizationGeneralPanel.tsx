import { useNavigate } from '@tanstack/react-router';
import { type ChangeEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { queryClient } from '@/core/http/queryClient.ts';
import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { cn } from '@/lib/utils.ts';
import type { Member } from '@/shared/api/organization-contracts.ts';
import { orgQueryKeys } from '@/shared/api/organization-query-keys.ts';
import {
  UPLOAD_IMAGE_CONTENT_TYPES,
  UPLOAD_MAX_BYTES,
  type UploadImageContentType,
} from '@/shared/api/uploads-api.ts';
import {
  leadingCharacters,
  personInitials,
} from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { QueryBoundary } from '@/shared/components/QueryBoundary/index.ts';
import { roleLook } from '@/shared/components/SettingsModal/account/account-roles.ts';
import {
  deleteWorkspace,
  firstName,
  matchesWorkspaceName,
  transferOwnership,
  WORKSPACE_NAME_MAX,
  workspaceNameSchema,
} from '@/shared/components/SettingsModal/organization/general/general-api.ts';
import {
  SettingsConfirm,
  SettingsField,
  SettingsNote,
  SettingsPageBody,
  SettingsPageSection,
  SettingsRow,
  SettingsRows,
  SettingsSaveBar,
  SettingsTag,
  SettingsTile,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useRegisterSettingsDirty } from '@/shared/components/SettingsModal/settings-dirty.tsx';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { useStepUpGuard } from '@/shared/components/StepUpDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { useLeaveOrganization, useMembers } from '@/shared/hooks/useMembers/index.ts';
import {
  useRemoveOrganizationLogo,
  useUploadOrganizationLogo,
} from '@/shared/hooks/useOrganizationLogo/index.ts';
import { usePlatformRoles } from '@/shared/hooks/useRoles/index.ts';
import { useUpdateOrganization } from '@/shared/hooks/useUpdateOrganization/index.ts';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Crown,
  Lock,
  Shield,
} from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';
import {
  type MyOrganizationSummary,
  useMyOrganizationSummaries,
} from '@/shared/tenancy/my-organization-summaries.ts';
import { hydrateSessionContext } from '@/shared/tenancy/session-context.ts';
import { renewSessionAfterLeaving } from '@/shared/tenancy/switch.ts';

const G = SETTINGS_KEYS.panels.general;
const MAX_LOGO_BYTES = UPLOAD_MAX_BYTES['organization-logo'];
const ACTION_CLASS = 'min-h-10 rounded-md';
const DANGER_ACTION_CLASS =
  'border-destructive-border text-destructive hover:bg-destructive-tint min-h-10 rounded-md';
/** Members' invite field (L45); General's empty transfer state focuses it (H:7667). */
const INVITE_INPUT_SELECTOR = '[data-testid="members-invite-emails"]';

const reportError = (error: unknown) => notify.error(mapFrontendError(error));

/**
 * Settings › General (L44; H:7639–7686): Basics (name ≤ 40, read-only slug, Save),
 * Logo row (Upload / Replace / Remove), then for the owner Transfer ownership (what
 * changes, a radio list of accepted members, a typed-name confirm, re-auth) and Delete
 * workspace (confirm → re-auth → `/`); anyone else sees who can transfer and Leave.
 * Admins edit Basics and Logo; Editors and Viewers read them.
 */
export function OrganizationGeneralPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const orgsQuery = useMyOrganizationSummaries();
  return (
    <div data-testid="settings-section-org-general">
      <SettingsSectionHeader section="general" />
      <QueryBoundary query={orgsQuery} errorMessage={t(G.loadFailed)}>
        {(orgs) => <GeneralBody orgs={orgs} />}
      </QueryBoundary>
    </div>
  );
}

function GeneralBody({ orgs }: { orgs: readonly MyOrganizationSummary[] }) {
  const organizationId = useOrganizationStore((s) => s.organizationId);
  const organizationSlug = useOrganizationStore((s) => s.organizationSlug);
  const { data: meContext } = useMeContext();
  const canManage = useCan({
    permission: 'organization:update',
    teamOrganizationOnly: true,
  });
  const activeOrg = orgs.find((o) => o.id === organizationId);
  const name = activeOrg?.name ?? '';
  const isOwner = roleLook(meContext?.myRoles[0]?.name).key === 'owner';

  return (
    <SettingsPageBody>
      <BasicsSection
        serverName={name}
        slug={activeOrg?.slug ?? organizationSlug ?? ''}
        canManage={canManage}
      />
      <LogoSection
        logoUrl={activeOrg?.logoUrl ?? null}
        name={name}
        canManage={canManage}
      />
      <TransferSection workspace={name} isOwner={isOwner} />
      {isOwner ? <DeleteSection workspace={name} /> : <LeaveSection workspace={name} />}
    </SettingsPageBody>
  );
}

function BasicsSection({
  serverName,
  slug,
  canManage,
}: {
  serverName: string;
  slug: string;
  canManage: boolean;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const update = useUpdateOrganization();
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? serverName;
  const parsed = workspaceNameSchema.safeParse(value);
  const dirty = value.trim() !== serverName;
  useRegisterSettingsDirty('org-general-name', dirty);
  let error: string | undefined;
  if (dirty && !parsed.success) {
    error = value.trim().length === 0 ? t(G.nameEmpty) : t(G.nameTooLong);
  }

  const save = () => {
    if (!dirty || !parsed.success) return;
    update.mutate(
      { name: parsed.data },
      {
        onSuccess: () => {
          setDraft(null);
          notify.success(t(G.saved));
        },
      },
    );
  };

  return (
    <SettingsPageSection title={t(G.basicsTitle)} data-testid="org-general-basics">
      <form
        className="mt-3.5 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <SettingsField label={t(G.nameLabel)} htmlFor="org-name" error={error}>
          <Input
            id="org-name"
            autoComplete="organization"
            value={value}
            maxLength={WORKSPACE_NAME_MAX}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t(G.namePlaceholder)}
            disabled={!canManage}
            aria-invalid={error !== undefined}
            data-testid="org-name"
          />
        </SettingsField>
        <SettingsField label={t(G.slugLabel)} htmlFor="org-slug" hint={t(G.slugHint)}>
          <Input
            id="org-slug"
            dir="ltr"
            value={slug}
            readOnly
            disabled
            className="bg-muted disabled:opacity-100"
            data-testid="org-slug"
          />
        </SettingsField>
        {canManage ? (
          <div>
            <SettingsSaveBar
              type="submit"
              label={t(G.save)}
              enabled={dirty && parsed.success}
              hint={dirty ? t(SETTINGS_KEYS.panels.profile.unsaved) : undefined}
              pending={update.isPending}
              testId="org-general-save"
            />
          </div>
        ) : (
          <SettingsNote>{t(G.readOnly)}</SettingsNote>
        )}
      </form>
    </SettingsPageSection>
  );
}

function logoSubKey(canManage: boolean, logoUrl: string | null): string {
  if (!canManage) return G.logoReadOnly;
  return logoUrl ? G.logoSubUploaded : G.logoSubNone;
}

function LogoSection({
  logoUrl,
  name,
  canManage,
}: {
  logoUrl: string | null;
  name: string;
  canManage: boolean;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const fileRef = useRef<HTMLInputElement>(null);
  const upload = useUploadOrganizationLogo();
  const remove = useRemoveOrganizationLogo();
  const busy = upload.isPending || remove.isPending;
  const initials = personInitials(name);

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!UPLOAD_IMAGE_CONTENT_TYPES.includes(file.type as UploadImageContentType)) {
      notify.error(
        i18n.t(ERRORS_KEYS.frontend.organization.logoInvalidType, { ns: ERRORS_NS }),
      );
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      notify.error(
        i18n.t(ERRORS_KEYS.frontend.organization.logoTooLarge, { ns: ERRORS_NS }),
      );
      return;
    }
    upload.mutate(file);
  }

  const tile = logoUrl ? (
    <span
      className="bg-muted size-11 shrink-0 overflow-hidden rounded-lg"
      data-testid="org-logo-preview"
    >
      <img
        src={logoUrl}
        alt={name ? t(G.logoAlt, { name }) : t(G.logoAltFallback)}
        className="size-full object-cover"
      />
    </span>
  ) : (
    <SettingsTile index={0} initials={initials || '?'} />
  );

  return (
    <SettingsPageSection
      title={t(G.logoTitle)}
      description={t(G.logoDescription)}
      data-testid="org-general-logo"
    >
      <input
        ref={fileRef}
        type="file"
        accept={UPLOAD_IMAGE_CONTENT_TYPES.join(',')}
        className="hidden"
        onChange={onFile}
        data-testid="org-logo-input"
      />
      <SettingsRows>
        <SettingsRow
          tile={tile}
          title={<span dir="auto">{name}</span>}
          sub={t(logoSubKey(canManage, logoUrl))}
          actions={
            canManage ? (
              <>
                <Button
                  variant="outline"
                  className={ACTION_CLASS}
                  onClick={() => fileRef.current?.click()}
                  isLoading={upload.isPending}
                  disabled={busy}
                  data-testid="org-logo-upload"
                >
                  {t(logoUrl ? G.replaceLogo : G.uploadLogo)}
                </Button>
                {logoUrl ? (
                  <Button
                    variant="outline"
                    className={DANGER_ACTION_CLASS}
                    onClick={() =>
                      remove.mutate(undefined, {
                        onSuccess: () => notify.success(t(G.logoRemoved)),
                      })
                    }
                    disabled={busy}
                    data-testid="org-logo-remove"
                  >
                    {t(G.removeLogo)}
                  </Button>
                ) : null}
              </>
            ) : null
          }
        />
      </SettingsRows>
    </SettingsPageSection>
  );
}

/** Accepted members other than the owner and me — who can take over (H:7642). */
function useTransferCandidates(enabled: boolean) {
  const { data: meContext } = useMeContext();
  const members = useMembers();
  const { roles } = usePlatformRoles(enabled);
  const me = meContext?.user.id;
  const candidates = members.rows.filter(
    (member) => member.status === 'active' && !member.isOwner && member.userId !== me,
  );
  const owner = members.rows.find((member) => member.isOwner) ?? null;
  const roleName = (member: Member) =>
    roles.find((role) => role.id === member.roleId)?.name ?? '';
  return { candidates, owner, roleName, members };
}

/**
 * The former owner is an Admin now: read the session again in place, so this open page and
 * the workspace's permissions follow at once (dropping the cache would leave the page on what
 * it had — bug 79), and refresh the members, who name the owner. The transfer is already done,
 * so a session read that fails is only tried again behind the page. An answer that lands after
 * a move to another workspace is dropped, and that workspace's session is read instead.
 */
async function refreshAfterTransfer(organizationId: string | null) {
  void queryClient.invalidateQueries({ queryKey: orgQueryKeys.members(organizationId) });
  try {
    await hydrateSessionContext(
      () => useOrganizationStore.getState().organizationId === organizationId,
    );
  } catch {
    const openNow = useOrganizationStore.getState().organizationId;
    void hydrateSessionContext(
      () => useOrganizationStore.getState().organizationId === openNow,
    ).catch(() => queryClient.invalidateQueries({ queryKey: meContextQueryKey }));
  }
}

function TransferSection({
  workspace,
  isOwner,
}: {
  workspace: string;
  isOwner: boolean;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const { candidates, owner, roleName } = useTransferCandidates(isOwner);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const organizationId = useOrganizationStore((s) => s.organizationId);
  const { guard, stepUpDialog } = useStepUpGuard();
  // Once handed over they are the owner, no longer a candidate: the closing confirm keeps them.
  const [handedTo, setHandedTo] = useState<Member | null>(null);
  const picked = handedTo ?? candidates.find((member) => member.id === pickedId) ?? null;
  const pickedFirst = picked ? firstName(picked.name) : '';

  const inviteInstead = () => {
    void navigate({
      to: '.',
      hash: settingsHash('organization', 'members'),
      search: (prev) => prev,
      replace: true,
    });
    window.setTimeout(() => {
      document.querySelector<HTMLInputElement>(INVITE_INPUT_SELECTOR)?.focus();
    }, 80);
  };

  const transfer = async () => {
    if (!picked) return;
    await guard(
      async () => {
        await transferOwnership(picked.userId);
        setHandedTo(picked);
        await refreshAfterTransfer(organizationId);
        setConfirmOpen(false);
        setPickedId(null);
        setHandedTo(null);
        notify.success(t(G.transferred, { name: pickedFirst }));
      },
      {
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.transfer),
      },
    );
  };

  if (!isOwner) {
    return (
      <SettingsPageSection
        title={t(G.transferTitle)}
        description={t(G.transferDescription)}
        data-testid="org-transfer"
      >
        <p className="text-muted-foreground mt-3 flex items-center gap-2 text-[0.875rem]">
          <Lock className="size-4 shrink-0" aria-hidden />
          {t(G.transferReadOnly, {
            name: owner ? firstName(owner.name) : t(G.transferOwnerFallback),
          })}
        </p>
      </SettingsPageSection>
    );
  }

  const changes = [
    {
      icon: Crown,
      tone: 3,
      text: picked ? t(G.changeBilling, { name: pickedFirst }) : t(G.changeBillingNone),
    },
    { icon: Shield, tone: 0, text: t(G.changeAdmin) },
    { icon: Check, tone: 2, text: t(G.changeNothing) },
  ];

  return (
    <SettingsPageSection
      title={t(G.transferTitle)}
      description={t(G.transferDescriptionOwner)}
      data-testid="org-transfer"
    >
      <div className="bg-muted mt-3.5 rounded-lg px-3.5 py-3">
        <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[0.08em] uppercase">
          {t(G.changesLabel)}
        </p>
        <ul className="mt-2 flex flex-col gap-2">
          {changes.map(({ icon: Icon, tone, text }) => (
            <li key={text} className="flex items-start gap-2.5 text-[0.875rem]">
              <span
                aria-hidden="true"
                className={cn(
                  'inline-flex size-6 shrink-0 items-center justify-center rounded-sm',
                  settingsTileTone(tone),
                )}
              >
                <Icon className="size-3.5" />
              </span>
              <span className="pt-0.5">{text}</span>
            </li>
          ))}
        </ul>
      </div>
      {candidates.length === 0 ? (
        <div
          className="mt-4 flex flex-wrap items-center gap-3"
          data-testid="org-transfer-empty"
        >
          <p className="text-muted-foreground flex-[1_1_15rem] text-[0.875rem]">
            {t(G.transferEmpty)}
          </p>
          <Button
            variant="outline"
            className={ACTION_CLASS}
            onClick={inviteInstead}
            data-testid="org-transfer-invite"
          >
            {t(G.inviteMember)}
            <ArrowRight data-icon="inline-end" className="rtl:-scale-x-100" />
          </Button>
        </div>
      ) : (
        <>
          <fieldset
            aria-label={t(G.pickLabel)}
            className="m-0 mt-4 flex min-w-auto flex-col gap-2 border-0 p-0"
          >
            {candidates.map((member, index) => {
              const on = member.id === pickedId;
              const role = roleName(member);
              return (
                <label
                  key={member.id}
                  data-testid={`org-transfer-pick-${member.id}`}
                  className={cn(
                    'has-focus-visible:outline-ring flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg border-[1.5px] px-3 py-2 text-start has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
                    on
                      ? 'border-primary bg-accent'
                      : 'border-border bg-card hover:bg-muted',
                  )}
                >
                  {/* The native radio: the row around it is its label and its look. */}
                  <input
                    type="radio"
                    name="org-transfer-pick"
                    value={member.id}
                    checked={on}
                    onChange={() => setPickedId(member.id)}
                    // Picking the chosen member again clears the pick, as the design's chips do.
                    onClick={() => {
                      if (on) setPickedId(null);
                    }}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    data-slot="pill"
                    className={cn(
                      'inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                      on ? 'border-primary' : 'border-disabled',
                    )}
                  >
                    {on ? <span className="bg-primary size-2.5 rounded-full" /> : null}
                  </span>
                  <SettingsTile
                    index={index + 1}
                    round
                    initials={leadingCharacters(member.name, 2).toUpperCase()}
                    className="size-9"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span dir="auto" className="truncate text-[0.9375rem] font-semibold">
                      {member.name}
                    </span>
                    <span
                      dir="ltr"
                      className="text-muted-foreground truncate text-[0.8125rem]"
                    >
                      {member.email}
                    </span>
                  </span>
                  {role ? (
                    <SettingsTag tone={settingsTileTone(roleLook(role).tone)}>
                      {role}
                    </SettingsTag>
                  ) : null}
                </label>
              );
            })}
          </fieldset>
          <div className="mt-4 flex justify-end">
            <Button
              className="min-h-11 rounded-md max-md:w-full"
              disabled={!picked}
              onClick={() => {
                setTyped('');
                setConfirmOpen(true);
              }}
              data-testid="org-transfer-go"
            >
              <Crown data-icon="inline-start" />
              {picked ? t(G.transferTo, { name: pickedFirst }) : t(G.transfer)}
            </Button>
          </div>
        </>
      )}
      <SettingsConfirm
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        icon={Crown}
        tone={3}
        title={t(G.transferConfirmTitle, { name: pickedFirst, workspace })}
        body={t(G.transferConfirmBody, { name: pickedFirst })}
        primaryLabel={t(G.transferConfirmAction, { name: pickedFirst })}
        primaryEnabled={matchesWorkspaceName(typed, workspace)}
        typedMatch
        onPrimary={transfer}
        secondaryLabel={t(G.cancel)}
        testId="org-transfer-confirm"
      >
        <SettingsField
          label={t(G.typeToConfirm, { workspace })}
          htmlFor="org-transfer-typed"
        >
          <Input
            id="org-transfer-typed"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            data-testid="org-transfer-typed"
          />
        </SettingsField>
      </SettingsConfirm>
      {stepUpDialog}
    </SettingsPageSection>
  );
}

function DeleteSection({ workspace }: { workspace: string }) {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { guard, stepUpDialog } = useStepUpGuard();

  const remove = async () => {
    await guard(
      async () => {
        await deleteWorkspace();
        // The token still names the deleted workspace (`me/context` would 404 on `/`).
        await renewSessionAfterLeaving();
        setOpen(false);
        await navigate({ to: '/' });
        notify.success(t(G.deleted, { workspace }));
      },
      {
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.deleteWorkspace),
      },
    );
  };

  return (
    <SettingsPageSection
      danger
      title={t(G.deleteTitle)}
      description={t(G.deleteDescription, { workspace })}
      data-testid="org-delete"
    >
      <SettingsRows>
        <SettingsRow
          tile={<SettingsTile index={1} icon={AlertCircle} />}
          title={t(G.deleteRow, { workspace })}
          sub={t(G.deleteSub)}
          actions={
            <Button
              variant="outline"
              className={DANGER_ACTION_CLASS}
              onClick={() => setOpen(true)}
              data-testid="org-delete-open"
            >
              {t(G.deleteAction)}
            </Button>
          }
        />
      </SettingsRows>
      <SettingsConfirm
        open={open}
        onOpenChange={setOpen}
        icon={AlertCircle}
        tone={1}
        title={t(G.deleteConfirmTitle, { workspace })}
        body={t(G.deleteConfirmBody)}
        primaryLabel={t(G.deleteAction)}
        danger
        onPrimary={remove}
        secondaryLabel={t(G.cancel)}
        testId="org-delete-confirm"
      />
      {stepUpDialog}
    </SettingsPageSection>
  );
}

function LeaveSection({ workspace }: { workspace: string }) {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const { data: meContext } = useMeContext();
  const leave = useLeaveOrganization();
  const [open, setOpen] = useState(false);
  const role = meContext?.myRoles[0]?.name ?? '';

  const go = async () => {
    try {
      await leave.mutateAsync();
      setOpen(false);
      await navigate({ to: '/' });
      notify.success(t(G.left, { workspace }));
    } catch (error) {
      reportError(error);
      throw error;
    }
  };

  return (
    <SettingsPageSection
      title={t(G.leaveTitle)}
      description={t(G.leaveDescription, { workspace })}
      data-testid="org-leave"
    >
      <SettingsRows>
        <SettingsRow
          tile={<SettingsTile index={4} icon={ArrowRight} />}
          title={t(G.leaveRow, { workspace })}
          sub={role ? t(G.leaveSub, { role }) : undefined}
          actions={
            <Button
              variant="outline"
              className={DANGER_ACTION_CLASS}
              onClick={() => setOpen(true)}
              data-testid="org-leave-open"
            >
              {t(G.leaveAction)}
            </Button>
          }
        />
      </SettingsRows>
      <SettingsConfirm
        open={open}
        onOpenChange={setOpen}
        icon={ArrowRight}
        tone={4}
        title={t(G.leaveConfirmTitle, { workspace })}
        body={t(G.leaveConfirmBody)}
        primaryLabel={t(G.leaveConfirmAction)}
        danger
        onPrimary={go}
        secondaryLabel={t(G.cancel)}
        testId="org-leave-confirm"
      />
    </SettingsPageSection>
  );
}
