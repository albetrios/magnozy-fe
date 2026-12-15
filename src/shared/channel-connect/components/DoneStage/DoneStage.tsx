import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import {
  avatarTintOf,
  initialsOf,
} from '@/shared/channel-connect/components/ChooseStage/account-avatar.ts';
import { AccountAvatar } from '@/shared/channel-connect/components/ChooseStage/AccountRow.tsx';
import { PermissionSummary } from '@/shared/channel-connect/components/PermissionSummary/index.ts';
import type { PickResult } from '@/shared/channel-connect/connect-api.ts';
import { handleOf, pickSummary } from '@/shared/channel-connect/connect-model.ts';
import {
  CONNECT_CTA_CLASS,
  CONNECT_SECONDARY_CLASS,
} from '@/shared/channel-connect/connect-styles.ts';
import { Check, Plus } from '@/shared/icons/index.ts';

/**
 * Props for the connect flow's Done stage: the accounts picked or reconnected, those
 * still to add, and its follow-up actions.
 */
export interface DoneStageProps {
  picked: readonly PickResult[];
  /** Reconnected accounts, when the login reconnected a business instead. */
  reconnected: number | null;
  /** The reconnected accounts' handles, when the callback listed them. */
  reconnectedHandles?: readonly string[];
  /** Accounts over 10, still to add. */
  later: readonly string[];
  onOpen: () => void;
  onAnother: () => void;
  onClose: () => void;
  /** The Meta business the login connected to, for the permissions summary. */
  businessName?: string | null;
  insightsAllowed?: boolean;
  /**
   * Onboarding's inline variant (connect-instagram.md › inline): one "Continue" in place of
   * the build button, no "Connect another" / "Done", and its auto-continue line under it.
   * Hovering or focusing the result calls `onHold` (it cancels the auto-continue).
   */
  inline?: { continueLabel: string; status?: ReactNode; onHold?: () => void };
}

/** Pure: the reason key of an account that was not added. */
function skippedKey(result: PickResult['result']): string {
  if (result === 'already_connected') return KEYS.done.reasonHere;
  return result === 'connected_elsewhere'
    ? KEYS.done.reasonElsewhere
    : KEYS.done.reasonNotShared;
}

/** Pure: whether the added accounts get their list — inline (onboarding) even for one (H:3343). */
const listsAccounts = (count: number, inline: boolean) =>
  count > 1 || (inline && count > 0);

const nameOf = (item: PickResult) =>
  handleOf({ username: item.handle, providerAccountId: item.providerAccountId });

/** The 104px hero: the one account's initials (or "+N") in a ringed disc with a check badge. */
function DoneHero({ handle, count }: { handle: string; count: number }) {
  const one = count === 1 && handle !== '';
  const label = count > 1 ? `+${count}` : initialsOf(handle);
  const tint = one
    ? avatarTintOf(handle)
    : 'bg-tone-lavender text-tone-lavender-foreground';
  return (
    <span aria-hidden className="relative mx-auto block size-26">
      <span
        data-slot="pill"
        className="from-tone-lavender via-tone-blush to-tone-butter absolute inset-0 rounded-full bg-conic"
      />
      <span
        data-slot="pill"
        className={cn(
          'border-card absolute inset-1.5 flex items-center justify-center rounded-full border-4 text-3xl font-extrabold',
          tint,
        )}
      >
        {label}
      </span>
      <span
        data-slot="pill"
        className="bg-success text-success-foreground border-card absolute end-0 bottom-0 flex size-8 items-center justify-center rounded-full border-3"
      >
        <Check className="size-4" />
      </span>
    </span>
  );
}

/**
 * The added accounts in one card, each with its initials and "Connected" — in the sheet as a
 * sub line with Open, inline (onboarding, H:3343) as a success chip at the row's end.
 */
function AddedList({
  handles,
  onOpen,
  chip = false,
}: {
  handles: readonly string[];
  onOpen?: () => void;
  chip?: boolean;
}) {
  const { t } = useTranslation(CONNECT_NS);
  return (
    <ul data-slot="card" className="bg-tone-lavender/25 divide-y rounded-2xl border px-3">
      {handles.map((handle) => (
        <li key={handle} className="flex items-center gap-3 py-2.5">
          <AccountAvatar handle={handle} />
          <span className="min-w-0 flex-1">
            <span className="block text-[0.90625rem] font-bold break-words">
              {handle}
            </span>
            {chip ? null : (
              <span className="text-muted-foreground block text-[0.78125rem]">
                {t(KEYS.done.connected)}
              </span>
            )}
          </span>
          {chip ? (
            <span
              data-slot="pill"
              className="bg-success-tint text-success inline-flex flex-none items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
            >
              <Check aria-hidden className="size-3" />
              {t(KEYS.done.connected)}
            </span>
          ) : null}
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              className={cn(CONNECT_SECONDARY_CLASS, 'min-h-9 px-3 text-[0.8125rem]')}
            >
              {t(KEYS.done.open)}
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * Done (connect-instagram.md › Done stage): the ringed hero, title and sub, what magnozy can
 * do, the added accounts (each with Open), the muted "Not added" box, then the butter build
 * button with "Done" — or onboarding's one "Continue".
 */
export function DoneStage({
  picked,
  reconnected,
  reconnectedHandles = [],
  later,
  onOpen,
  onAnother,
  onClose,
  businessName = null,
  insightsAllowed,
  inline,
}: DoneStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const { added, skipped } = pickSummary(picked);
  const reconnecting = reconnected !== null;
  // A reconnect lists the accounts working again; a pick lists those it added.
  const handles = reconnecting ? reconnectedHandles : added.map(nameOf);
  const count = reconnecting ? reconnected : added.length;
  const first = handles[0];
  const copy = doneCopyOf({ reconnecting, count, first, businessName });
  const title = t(copy.title, copy.params);
  const sub = t(copy.sub, copy.params);
  const one = !reconnecting && count === 1;
  const notAdded = skipped.length + later.length;

  return (
    <fieldset
      className="m-0 flex min-w-0 flex-col gap-5 border-0 p-0"
      data-testid={IDS.stage('done')}
      onMouseEnter={inline?.onHold}
      onFocus={inline?.onHold}
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <DoneHero handle={first ?? ''} count={count} />
        <h2 className="font-heading text-2xl leading-tight font-extrabold tracking-[-0.035em] text-balance">
          {title}
        </h2>
        <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">{sub}</p>
      </div>
      {count > 0 ? (
        <PermissionSummary
          businessName={businessName}
          insightsAllowed={insightsAllowed}
        />
      ) : null}
      {listsAccounts(handles.length, Boolean(inline)) ? (
        <AddedList
          handles={handles}
          onOpen={inline ? undefined : onOpen}
          chip={Boolean(inline)}
        />
      ) : null}
      {notAdded > 0 ? (
        <div className="bg-muted/70 rounded-2xl px-4 py-3 text-[0.8125rem]">
          <p className="font-bold">{t(KEYS.done.notAdded, { count: notAdded })}</p>
          <ul className="text-muted-foreground mt-1.5 flex flex-col gap-1">
            {skipped.map((item) => (
              <li key={item.providerAccountId}>
                <span className="text-foreground font-semibold">{nameOf(item)}</span> ·{' '}
                {t(skippedKey(item.result))}
              </li>
            ))}
            {later.map((id) => (
              <li key={id}>{handleOf({ username: null, providerAccountId: id })}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {inline ? (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            data-testid={IDS.doneOpen}
            onClick={onOpen}
            data-connect-primary=""
            className={CONNECT_CTA_CLASS}
          >
            {inline.continueLabel}
          </button>
          {inline.status}
        </div>
      ) : (
        <SheetActions
          first={first}
          one={one}
          onOpen={onOpen}
          onAnother={onAnother}
          onClose={onClose}
        />
      )}
    </fieldset>
  );
}

/**
 * Pure: the title and sub keys — "Reconnected {business}", "Connected {handle}" (one) or
 * "{n} accounts added" — and their values.
 */
function doneCopyOf({
  reconnecting,
  count,
  first,
  businessName,
}: {
  reconnecting: boolean;
  count: number;
  first: string | undefined;
  businessName: string | null;
}): { title: string; sub: string; params: Record<string, string | number> } {
  const params = { count, handle: first ?? '', business: businessName ?? '' };
  if (reconnecting) {
    const title = businessName
      ? KEYS.done.titleReconnectBusiness
      : KEYS.done.titleReconnect;
    return { title, sub: KEYS.done.subReconnect, params };
  }
  if (count === 1 && first) {
    return { title: KEYS.done.titleOne, sub: KEYS.done.subOne, params };
  }
  return { title: KEYS.done.titleMany, sub: KEYS.done.subMany, params };
}

/**
 * The sheet's buttons: "Build its first automation" (one) or "Start with {handle}", "Done",
 * and "Connect another account" under them for a single account.
 */
function SheetActions({
  first,
  one,
  onOpen,
  onAnother,
  onClose,
}: {
  first: string | undefined;
  one: boolean;
  onOpen: () => void;
  onAnother: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation(CONNECT_NS);
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex w-full flex-wrap justify-center gap-2.5">
        {first ? (
          <button
            type="button"
            data-testid={IDS.doneOpen}
            onClick={onOpen}
            data-connect-primary=""
            className={CONNECT_CTA_CLASS}
          >
            {one ? <Plus aria-hidden className="size-4" /> : null}
            {one ? t(KEYS.done.build) : t(KEYS.done.startWith, { handle: first })}
          </button>
        ) : null}
        <button
          type="button"
          data-testid={IDS.doneClose}
          onClick={onClose}
          className={CONNECT_SECONDARY_CLASS}
        >
          {t(KEYS.done.close)}
        </button>
      </div>
      {one ? (
        <button
          type="button"
          data-testid={IDS.doneAnother}
          onClick={onAnother}
          className="text-foreground min-h-7 text-[0.8125rem] font-semibold underline underline-offset-3"
        >
          {t(KEYS.done.another)}
        </button>
      ) : null}
    </div>
  );
}
