import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
  PICK_MAX,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { PermissionSummary } from '@/shared/channel-connect/components/PermissionSummary/index.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import type { SharedAccount } from '@/shared/channel-connect/connect-api.ts';
import { initialPick } from '@/shared/channel-connect/connect-model.ts';
import {
  CONNECT_CTA_CLASS,
  CONNECT_LINK_CLASS,
} from '@/shared/channel-connect/connect-styles.ts';
import { InstagramMark } from '@/shared/icons/index.ts';

import { AccountRow } from './AccountRow.tsx';

/**
 * Props for the connect flow's Choose stage: the accounts Meta shared, the business they came
 * through, and its add, back and share-more handlers.
 */
export interface ChooseStageProps {
  accounts: readonly SharedAccount[];
  /** The Meta business the login connected to (`null` when Meta did not say). */
  businessName?: string | null;
  insightsAllowed?: boolean;
  onAdd: (ids: string[]) => void;
  onBack: () => void;
  onShareMore: () => void;
}

const asList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];

/** The empty box: nothing shared (numbered reasons) or nothing new to add. */
function EmptyBox({ nothingShared }: { nothingShared: boolean }) {
  const { t } = useTranslation(CONNECT_NS);
  const reasons = asList(t(KEYS.choose.emptyReasons, { returnObjects: true }));
  return (
    <div
      data-slot="card"
      data-testid="connect-choose-empty"
      className="bg-muted/60 rounded-2xl border border-dashed px-4.5 py-4"
    >
      <p className="text-[0.96875rem] font-extrabold">
        {t(nothingShared ? KEYS.choose.emptyTitle : KEYS.choose.nonewTitle)}
      </p>
      <p className="text-muted-foreground mt-1 text-[0.84375rem]">
        {t(nothingShared ? KEYS.choose.emptyBody : KEYS.choose.nonewBody)}
      </p>
      {nothingShared ? (
        <ol className="mt-3 flex flex-col gap-2 text-[0.84375rem]">
          {reasons.map((line, index) => (
            <li key={line} className="flex items-start gap-2.5">
              <span
                aria-hidden
                data-slot="pill"
                className="bg-card flex size-5.5 flex-none items-center justify-center rounded-full border font-mono text-[0.6875rem] font-bold"
              >
                {index + 1}
              </span>
              {line}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

/** The footer's left line: nothing to connect, "{n} selected", or "None selected". */
function FooterSummary({ empty, count }: { empty: boolean; count: number }) {
  const { t } = useTranslation(CONNECT_NS);
  let text = t(KEYS.choose.none);
  if (empty) text = t(KEYS.choose.emptyFooter);
  else if (count > 0) text = t(KEYS.choose.selected, { count });
  return (
    <span
      className={cn(
        'flex-1 text-[0.84375rem]',
        count > 0 && !empty ? 'font-bold' : 'text-muted-foreground',
      )}
    >
      {text}
    </span>
  );
}

/**
 * Choose (connect-instagram.md › Choose stage): the Instagram tile beside "Back from
 * Instagram", the count line, what meepzo can do, then every shared account — the free ones
 * ticked; up to 10 are added at once, the rest right after (no new Meta login). The footer
 * sticks to the sheet's bottom.
 */
export function ChooseStage({
  accounts,
  businessName = null,
  insightsAllowed,
  onAdd,
  onBack,
  onShareMore,
}: ChooseStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const pickable = initialPick(accounts);
  const [ticked, setTicked] = useState<string[]>(pickable);
  const toggle = (id: string) =>
    setTicked((list) =>
      list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    );
  const allTicked = ticked.length === pickable.length;
  const count = ticked.length;
  const empty = pickable.length === 0;

  return (
    <div className="flex flex-col gap-4" data-testid={IDS.stage('choose')}>
      <StageHeader
        layout="row"
        kicker={t(KEYS.choose.kicker)}
        title={t(KEYS.choose.title)}
        lead={t(KEYS.choose.count, { shared: accounts.length, ready: pickable.length })}
        icon={<InstagramMark />}
        tint="bg-card border-hard border-[1.5px]"
      />
      {accounts.length > 0 ? (
        <PermissionSummary
          businessName={businessName}
          insightsAllowed={insightsAllowed}
        />
      ) : null}
      {empty ? (
        <EmptyBox nothingShared={accounts.length === 0} />
      ) : (
        <p className="text-muted-foreground text-[0.8125rem]">{t(KEYS.choose.help)}</p>
      )}
      {accounts.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground flex-1 font-mono text-[0.65625rem] tracking-[.08em] uppercase">
              {t(KEYS.choose.sharedLabel)}
            </p>
            {pickable.length > 1 ? (
              <button
                type="button"
                data-testid={IDS.selectAll}
                onClick={() => setTicked(allTicked ? [] : pickable)}
                className={CONNECT_LINK_CLASS}
              >
                {t(allTicked ? KEYS.choose.selectNone : KEYS.choose.selectAll)}
              </button>
            ) : null}
          </div>
          <div
            role="group"
            aria-label={t(KEYS.choose.groupAria)}
            className="flex flex-col gap-2"
          >
            {accounts.map((account) => (
              <AccountRow
                key={account.providerAccountId}
                account={account}
                ticked={ticked.includes(account.providerAccountId)}
                onToggle={() => toggle(account.providerAccountId)}
              />
            ))}
          </div>
        </div>
      ) : null}
      {count > PICK_MAX ? (
        <p
          role="status"
          className="bg-tone-butter/40 rounded-xl px-3 py-2 text-[0.8125rem] font-semibold"
        >
          {t(KEYS.choose.over, { count, rest: count - PICK_MAX })}
        </p>
      ) : null}
      <div
        data-slot="choose-footer"
        className="bg-card sticky bottom-0 flex flex-wrap items-center gap-3 border-t pt-3 pb-1"
      >
        <FooterSummary empty={empty} count={count} />
        {empty ? (
          <button
            type="button"
            data-testid={IDS.shareMore}
            onClick={onShareMore}
            className={CONNECT_CTA_CLASS}
          >
            {t(accounts.length === 0 ? KEYS.error.retry : KEYS.choose.shareMore)}
          </button>
        ) : (
          <button
            type="button"
            data-testid={IDS.add}
            aria-disabled={count === 0}
            onClick={() => (count > 0 ? onAdd(ticked) : undefined)}
            className={CONNECT_CTA_CLASS}
          >
            {count > 0
              ? t(KEYS.choose.add, { count: Math.min(count, PICK_MAX) })
              : t(KEYS.choose.addNone)}
          </button>
        )}
        <div className="flex basis-full justify-between">
          <button
            type="button"
            data-testid={IDS.back}
            onClick={onBack}
            className={CONNECT_LINK_CLASS}
          >
            {t(KEYS.choose.back)}
          </button>
          {empty ? null : (
            <button
              type="button"
              data-testid={IDS.shareMore}
              onClick={onShareMore}
              className={CONNECT_LINK_CLASS}
            >
              {t(KEYS.choose.shareMore)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
