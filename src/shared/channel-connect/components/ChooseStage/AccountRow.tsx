import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import type { SharedAccount } from '@/shared/channel-connect/connect-api.ts';
import { handleOf } from '@/shared/channel-connect/connect-model.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Check, InstagramGlyph } from '@/shared/icons/index.ts';

import { avatarTintOf, initialsOf } from './account-avatar.ts';

/**
 * Props for one account row in the connect flow's Choose stage: the shared account,
 * whether it is ticked and its toggle.
 */
export interface AccountRowProps {
  account: SharedAccount;
  ticked: boolean;
  onToggle: () => void;
}

/** Pure: the reason key a row shows. */
function reasonKey(state: SharedAccount['state']): string {
  if (state === 'connected_here') return KEYS.choose.here;
  return state === 'connected_elsewhere' ? KEYS.choose.elsewhere : KEYS.choose.ready;
}

/** The account-type pill's paint (Personal grey, Creator blush, Business sky). */
const TYPE_PILL: Record<NonNullable<SharedAccount['accountType']>, string> = {
  personal: 'bg-muted text-muted-foreground',
  creator: 'bg-tone-blush text-tone-blush-foreground',
  business: 'bg-tone-sky text-tone-sky-foreground',
};

/** The 42px round avatar with its Instagram badge (connect-instagram.md › Anatomy). */
export function AccountAvatar({
  handle,
  muted = false,
  className,
}: {
  handle: string;
  muted?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn('relative flex-none', muted && 'opacity-70 grayscale', className)}
    >
      <span
        className={cn(
          'flex size-10.5 items-center justify-center rounded-xl text-sm font-bold',
          avatarTintOf(handle),
        )}
      >
        {initialsOf(handle)}
      </span>
      <span
        data-slot="pill"
        className="bg-card ring-card absolute -end-0.5 -bottom-0.5 flex size-4.75 items-center justify-center rounded-full ring-2 [&_svg]:size-3"
      >
        <InstagramGlyph className="text-mark-instagram" />
      </span>
    </span>
  );
}

/**
 * One shared account (connect-instagram.md › Row states): avatar, handle and type pill, the
 * "{name} · {followers} followers" line, the reason, and its 22px box. Ready rows tick on a
 * lilac fill; "Already in this workspace" is dashed with a filled box; "Connected in another
 * workspace" greys its avatar.
 */
export function AccountRow({ account, ticked, onToggle }: AccountRowProps) {
  const { t } = useTranslation(CONNECT_NS);
  const { formatNumber } = useLocaleFormat();
  const locked = account.state !== 'free';
  const here = account.state === 'connected_here';
  const elsewhere = account.state === 'connected_elsewhere';
  const handle = handleOf(account);
  const followers =
    account.followers === undefined || account.followers === null
      ? null
      : t(KEYS.choose.followers, {
          count: account.followers,
          // The prototype's "12k" / "3.8k": the English compact thousands in lower case.
          followers: formatNumber(account.followers, {
            notation: 'compact',
            maximumFractionDigits: 1,
          }).replace(/(\d)K$/u, '$1k'),
        });
  const sub = [account.displayName, followers].filter(Boolean).join(' · ');
  return (
    <label
      data-slot="account-row"
      className={cn(
        'bg-card has-[:focus-visible]:outline-link flex min-h-16 w-full items-center gap-3 rounded-2xl border-[1.5px] px-3.5 py-2.5 text-start has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2',
        !locked && 'hover:border-primary cursor-pointer',
        ticked && 'border-primary bg-tone-lavender/40',
        locked && 'bg-muted/70 cursor-default border-dashed',
      )}
    >
      {/* The native checkbox holds the state; the label around it is the visual row.
          (This comment leads the label on purpose: jsx-a11y 6.10's
          label-has-associated-control crashes on a label whose first child is an element.) */}
      <input
        type="checkbox"
        checked={ticked || here}
        disabled={locked}
        data-testid={IDS.account(account.providerAccountId)}
        onChange={onToggle}
        className="peer sr-only"
      />
      <AccountAvatar handle={handle} muted={elsewhere} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="text-[0.90625rem] font-bold break-words">{handle}</span>
          {account.accountType ? (
            <span
              data-slot="pill"
              className={cn(
                'rounded-full px-2 font-mono text-[0.65625rem] leading-4.5',
                TYPE_PILL[account.accountType],
              )}
            >
              {t(KEYS.choose.type(account.accountType))}
            </span>
          ) : null}
        </span>
        {sub ? (
          <span className="text-muted-foreground block text-[0.78125rem]">{sub}</span>
        ) : null}
        <span
          className={cn(
            'block text-[0.78125rem] font-semibold',
            elsewhere ? 'text-muted-foreground' : 'text-success',
          )}
        >
          {t(reasonKey(account.state))}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          'border-border-strong flex size-5.5 flex-none items-center justify-center rounded-xs border-[1.5px]',
          ticked && 'bg-primary border-primary text-primary-foreground',
          here && 'bg-muted-foreground text-background border-transparent',
          elsewhere && 'bg-muted border-transparent',
        )}
      >
        {ticked || here ? <Check className="size-3.5" /> : null}
      </span>
    </label>
  );
}
