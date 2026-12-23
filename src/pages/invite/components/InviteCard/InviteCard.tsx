import { Link } from '@tanstack/react-router';
import { type ReactNode, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { personLetter } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { personInitials } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { RoleChip } from '@/shared/components/RoleChip/index.ts';
import { StatusAction } from '@/shared/components/StatusLayout/index.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import type { AppIcon } from '@/shared/icons/index.ts';
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Clock,
  X,
} from '@/shared/icons/index.ts';

import { ACCEPT_INVITE_TEST_IDS, AUTH_KEYS, AUTH_NS } from '../../invite.constants.ts';
import type { InvitationPreview } from '../../invite.contracts.ts';
import type { InviteView } from '../../invite-view.ts';

type ResolvedView = Exclude<InviteView, 'loading' | 'valid'>;

/** Each non-valid state's tile (workspace-invitation.md, States) — literal classes for Tailwind. */
const STATE_TILES: Readonly<
  Record<ResolvedView, { icon: AppIcon; tone: string; iconClassName?: string }>
> = {
  accepted: { icon: Check, tone: 'bg-tone-mint text-tone-mint-foreground' },
  expired: { icon: Clock, tone: 'bg-tone-butter text-tone-butter-foreground' },
  revoked: { icon: X, tone: 'bg-tone-blush text-tone-blush-foreground' },
  // Flipped on the vertical axis: the design draws the right-pointing arrow on top.
  wrong: {
    icon: ArrowLeftRight,
    tone: 'bg-tone-sky text-tone-sky-foreground',
    iconClassName: '-scale-y-100',
  },
  signedOut: { icon: ArrowRight, tone: 'bg-tone-lavender text-tone-lavender-foreground' },
  failed: { icon: AlertCircle, tone: 'bg-tone-blush text-tone-blush-foreground' },
};

/**
 * The invite card's button handlers, one per action its states offer (accept, decline,
 * open the workspace, sign in, switch account, retry).
 */
export interface InviteCardActions {
  accept: () => void;
  decline: () => void;
  openWorkspace: () => void;
  signIn: () => void;
  switchAccount: () => void;
  retry: () => void;
}

interface InviteCardProps {
  view: InviteView;
  preview: InvitationPreview | undefined;
  /** Which write is running — the other buttons wait for it. */
  pending: 'accept' | 'decline' | 'switch' | null;
  actions: InviteCardActions;
}

/** The inviter's initial over the workspace tile, both tilted (valid only). */
function InviteAvatars({ preview }: Readonly<{ preview: InvitationPreview }>) {
  return (
    <div aria-hidden="true" className="flex items-center justify-center">
      {preview.inviterFirstName ? (
        <span
          data-slot="pill"
          className="bg-tone-lavender text-tone-lavender-foreground border-card font-heading z-1 grid size-16 -rotate-5 place-items-center rounded-full border-[3px] text-[26px] font-extrabold"
        >
          {personLetter(preview.inviterFirstName)}
        </span>
      ) : null}
      <span
        className={cn(
          'bg-tone-butter text-tone-butter-foreground font-heading grid size-16.5 rotate-6 place-items-center rounded-2xl text-[22px] font-extrabold',
          preview.inviterFirstName && '-ms-3.5',
        )}
      >
        {personInitials(preview.workspaceName)}
      </span>
    </div>
  );
}

function StateTile({ view }: Readonly<{ view: ResolvedView }>) {
  const { icon: Icon, tone, iconClassName } = STATE_TILES[view];
  return (
    <span
      aria-hidden="true"
      className={cn('grid size-16.5 -rotate-5 place-items-center rounded-2xl', tone)}
    >
      <Icon className={cn('size-7', iconClassName)} />
    </span>
  );
}

/** The copy of a resolved state, with the invitation's names filled in. */
function useStateCopy(view: ResolvedView, preview: InvitationPreview | undefined) {
  const { t } = useTranslation(AUTH_NS);
  const keys = AUTH_KEYS.invite[view];
  const values = {
    workspace: preview?.workspaceName ?? '',
    inviter: preview?.inviterFirstName ?? '',
  };
  let body = t(keys.body, values);
  if (view === 'expired' && !preview?.inviterFirstName) {
    body = t(AUTH_KEYS.invite.expired.bodyNoInviter, values);
  }
  return { title: t(keys.title), body, action: t(keys.action) };
}

function ValidContent({
  preview,
  pending,
  actions,
}: Readonly<{
  preview: InvitationPreview;
  pending: InviteCardProps['pending'];
  actions: InviteCardActions;
}>) {
  const { t } = useTranslation(AUTH_NS);
  const values = {
    inviter: preview.inviterFirstName ?? '',
    workspace: preview.workspaceName,
    role: preview.roleName,
    // "as an Editor" / "as a Viewer" (H: invite card): English picks the article by the
    // role's first letter; a locale without the `_vowel` form falls back to the base line.
    context: /^[aeiou]/i.test(preview.roleName) ? 'vowel' : undefined,
  };
  return (
    <>
      <InviteAvatars preview={preview} />
      <CardText
        title={t(AUTH_KEYS.invite.valid.title)}
        body={
          preview.inviterFirstName
            ? t(AUTH_KEYS.invite.valid.body, values)
            : t(AUTH_KEYS.invite.valid.bodyNoInviter, values)
        }
      />
      <RoleChip
        roleName={preview.roleName}
        label={t(AUTH_KEYS.invite.valid.role, { role: preview.roleName })}
        className="mt-3.5"
        testId={ACCEPT_INVITE_TEST_IDS.role}
      />
      <div className="mt-6 flex w-full flex-col gap-2">
        <StatusAction
          trailingIcon={false}
          className="bg-success text-success-foreground w-full"
          aria-busy={pending === 'accept'}
          disabled={pending === 'decline'}
          onClick={actions.accept}
          data-testid={ACCEPT_INVITE_TEST_IDS.primary}
        >
          {pending === 'accept'
            ? t(AUTH_KEYS.invite.valid.joining)
            : t(AUTH_KEYS.invite.valid.accept)}
        </StatusAction>
        <StatusAction
          variant="secondary"
          className="text-muted-foreground min-h-12 w-full rounded-lg text-[14.5px] font-semibold"
          disabled={pending !== null}
          onClick={actions.decline}
          data-testid={ACCEPT_INVITE_TEST_IDS.decline}
        >
          {t(AUTH_KEYS.invite.valid.decline)}
        </StatusAction>
      </div>
    </>
  );
}

function CardText({ title, body }: Readonly<{ title: string; body: ReactNode }>) {
  return (
    <>
      <h1
        tabIndex={-1}
        data-testid={ACCEPT_INVITE_TEST_IDS.title}
        className="font-heading mt-5 text-3xl leading-[1.06] font-extrabold tracking-[-0.04em] outline-none"
      >
        {title}
      </h1>
      <p className="text-muted-foreground mt-2.5 max-w-82.5 text-[0.9375rem] leading-[1.55]">
        {body}
      </p>
    </>
  );
}

function ResolvedContent({
  view,
  preview,
  pending,
  actions,
}: Readonly<{
  view: ResolvedView;
  preview: InvitationPreview | undefined;
  pending: InviteCardProps['pending'];
  actions: InviteCardActions;
}>) {
  const copy = useStateCopy(view, preview);
  const toSignIn = view === 'expired' || view === 'revoked';
  const onClick: Record<Exclude<ResolvedView, 'expired' | 'revoked'>, () => void> = {
    accepted: actions.openWorkspace,
    wrong: actions.switchAccount,
    signedOut: actions.signIn,
    failed: actions.retry,
  };
  return (
    <>
      <StateTile view={view} />
      <CardText title={copy.title} body={copy.body} />
      <div className="mt-6 flex w-full flex-col gap-2">
        {toSignIn ? (
          <StatusAction
            asChild
            trailingIcon={false}
            className="w-full"
            data-testid={ACCEPT_INVITE_TEST_IDS.primary}
          >
            <Link to="/login">{copy.action}</Link>
          </StatusAction>
        ) : (
          <StatusAction
            trailingIcon={false}
            className="w-full"
            aria-busy={pending === 'switch'}
            onClick={onClick[view]}
            data-testid={ACCEPT_INVITE_TEST_IDS.primary}
          >
            {copy.action}
          </StatusAction>
        )}
      </div>
    </>
  );
}

/**
 * The invitation card (workspace-invitation.md): one card, seven contents —
 * the loading line, the valid invite with its two answers, and a resolved
 * state with its one way on. Focus moves to the heading once the invite has
 * resolved — read first, one Tab from the answer — so the primary is not drawn
 * in its keyboard-focus fill on arrival (the design shows it at rest).
 */
export function InviteCard({
  view,
  preview,
  pending,
  actions,
}: Readonly<InviteCardProps>) {
  const { t } = useTranslation(AUTH_NS);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (view === 'loading') return;
    cardRef.current
      ?.querySelector<HTMLElement>(`[data-testid="${ACCEPT_INVITE_TEST_IDS.title}"]`)
      ?.focus({ preventScroll: true });
  }, [view]);

  let content: ReactNode;
  if (view === 'loading') {
    content = (
      <output className="flex flex-col items-center py-6">
        <Spinner
          data-testid={ACCEPT_INVITE_TEST_IDS.loading}
          className="text-ring size-11.5"
        />
        <p className="text-muted-foreground mt-5 text-[0.9375rem]">
          {t(AUTH_KEYS.invite.loading)}
        </p>
      </output>
    );
  } else if (view === 'valid' && preview) {
    content = <ValidContent preview={preview} pending={pending} actions={actions} />;
  } else {
    content = (
      <ResolvedContent
        view={view === 'valid' ? 'failed' : view}
        preview={preview}
        pending={pending}
        actions={actions}
      />
    );
  }

  // The card floats on the page (workspace-invitation.md, Card): the look paints cards with
  // `--elevation-card` (flat), so this one points that token at the panel shadow.
  return (
    <div
      ref={cardRef}
      data-slot="card"
      data-view={view}
      data-testid={ACCEPT_INVITE_TEST_IDS.card}
      aria-live="polite"
      className="bg-card border-border animate-rise flex w-full max-w-110 flex-col items-center rounded-2xl border px-7 pt-8 pb-7 text-center [--elevation-card:var(--elevation-panel)]"
    >
      {content}
    </div>
  );
}
