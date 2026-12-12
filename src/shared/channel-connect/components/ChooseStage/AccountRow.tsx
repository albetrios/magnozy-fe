import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import type { SharedAccount } from '@/shared/channel-connect/connect-api.ts';
import { handleOf } from '@/shared/channel-connect/connect-model.ts';
import { Check } from '@/shared/icons/index.ts';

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

/** One shared account: pickable (a checkbox row) or locked with its reason. */
export function AccountRow({ account, ticked, onToggle }: AccountRowProps) {
  const { t } = useTranslation(CONNECT_NS);
  const locked = account.state !== 'free';
  const handle = handleOf(account);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={ticked}
      aria-disabled={locked}
      disabled={locked}
      data-testid={IDS.account(account.providerAccountId)}
      data-slot="account-row"
      onClick={onToggle}
      className={cn(
        'bg-card flex min-h-16 w-full items-center gap-3 rounded-2xl border-[1.5px] px-3.5 py-2.5 text-start',
        ticked && 'border-primary bg-primary/8',
        locked && 'bg-muted cursor-default border-dashed',
      )}
    >
      <span
        aria-hidden
        data-slot="pill"
        className={cn(
          'bg-tone-lavender text-tone-lavender-foreground flex size-10.5 flex-none items-center justify-center rounded-full text-sm font-bold uppercase',
          account.state === 'connected_elsewhere' && 'opacity-70 grayscale',
        )}
      >
        {handle.slice(1, 3)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.90625rem] font-bold break-words">{handle}</span>
        <span
          className={cn(
            'block text-[0.78125rem] font-semibold',
            locked ? 'text-muted-foreground' : 'text-success',
          )}
        >
          {t(reasonKey(account.state))}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          'flex size-5.5 flex-none items-center justify-center rounded-md border-[1.5px]',
          ticked && 'bg-primary border-primary text-primary-foreground',
          locked && 'bg-muted-foreground/40 border-transparent',
        )}
      >
        {ticked ? <Check className="size-3.5" /> : null}
      </span>
    </button>
  );
}
