import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { Check } from '@/shared/icons/index.ts';

/** Props for the permissions summary: the business, and whether insights were allowed. */
export interface PermissionSummaryProps {
  /** The Meta business the login connected to; `null` names Meta itself. */
  businessName: string | null;
  /** `undefined` when unknown — the optional row is left out. */
  insightsAllowed?: boolean;
}

const ROWS = ['profile', 'comments', 'messages'] as const;

/** One summary row: a green check (or an empty dot when not allowed) and its line. */
function Row({ ok, text, rule = false }: { ok: boolean; text: string; rule?: boolean }) {
  return (
    <li
      className={cn(
        'flex min-h-8 items-center gap-2.5 text-[0.84375rem]',
        rule && 'mt-1.5 border-t pt-2',
      )}
    >
      <span
        aria-hidden
        data-slot="pill"
        className={cn(
          'flex size-5.5 flex-none items-center justify-center rounded-full',
          ok
            ? 'bg-success-tint text-success'
            : 'border-muted-foreground/50 border-[1.5px]',
        )}
      >
        {ok ? <Check className="size-3.25" /> : null}
      </span>
      {text}
    </li>
  );
}

/**
 * "Connected to {business}" and "What magnozy can do" (connect-instagram.md › Choose header):
 * three required permissions with green checks, then "Follower and post numbers" — checked
 * when insights were allowed, an empty dot when not, left out when unknown.
 */
export function PermissionSummary({
  businessName,
  insightsAllowed,
}: PermissionSummaryProps) {
  const { t } = useTranslation(CONNECT_NS);
  return (
    <div data-slot="card" className="bg-card rounded-2xl border px-4 py-3">
      <p className="flex items-center gap-2 text-[0.90625rem] font-extrabold">
        <span
          aria-hidden
          data-slot="pill"
          className="bg-success-tint text-success flex size-5.5 items-center justify-center rounded-full"
        >
          <Check className="size-3.25" />
        </span>
        {businessName
          ? t(KEYS.summary.connectedTo, { business: businessName })
          : t(KEYS.summary.connectedMeta)}
      </p>
      <p className="text-muted-foreground mt-3 font-mono text-[0.65625rem] tracking-[.08em] uppercase">
        {t(KEYS.summary.can)}
      </p>
      <ul className="mt-1">
        {ROWS.map((row) => (
          <Row key={row} ok text={t(KEYS.summary.row(row))} />
        ))}
        {insightsAllowed === undefined ? null : (
          <Row ok={insightsAllowed} text={t(KEYS.summary.row('insights'))} rule />
        )}
      </ul>
    </div>
  );
}
