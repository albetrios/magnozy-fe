import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
  PICK_MAX,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import type { SharedAccount } from '@/shared/channel-connect/connect-api.ts';
import { initialPick } from '@/shared/channel-connect/connect-model.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { InstagramGlyph } from '@/shared/icons/index.ts';

import { AccountRow } from './AccountRow.tsx';

/**
 * Props for the connect flow's Choose stage: the accounts Meta shared and its add, back
 * and share-more handlers.
 */
export interface ChooseStageProps {
  accounts: readonly SharedAccount[];
  onAdd: (ids: string[]) => void;
  onBack: () => void;
  onShareMore: () => void;
}

/**
 * Choose: every account Meta shared, the free ones ticked; up to 10 are added at once, the
 * rest right after (no new Meta login).
 */
export function ChooseStage({ accounts, onAdd, onBack, onShareMore }: ChooseStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const pickable = initialPick(accounts);
  const [ticked, setTicked] = useState<string[]>(pickable);
  const toggle = (id: string) =>
    setTicked((list) =>
      list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    );
  const allTicked = ticked.length === pickable.length;
  const count = ticked.length;

  return (
    <div className="flex flex-col gap-4" data-testid={IDS.stage('choose')}>
      <StageHeader
        kicker={t(KEYS.choose.kicker)}
        title={t(KEYS.choose.title)}
        lead={t(KEYS.choose.count, { shared: accounts.length, ready: pickable.length })}
        icon={<InstagramGlyph />}
        tint={TONE_CLASSES.blush.surface}
      />
      <div className="flex items-center gap-2">
        <p className="text-muted-foreground flex-1 text-[0.8125rem]">
          {t(KEYS.choose.help)}
        </p>
        {pickable.length > 1 ? (
          <button
            type="button"
            data-testid={IDS.selectAll}
            onClick={() => setTicked(allTicked ? [] : pickable)}
            className="text-primary text-[0.8125rem] font-semibold"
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
      {count > PICK_MAX ? (
        <p role="status" className="text-[0.8125rem] font-semibold">
          {t(KEYS.choose.over, { count, rest: count - PICK_MAX })}
        </p>
      ) : null}
      <div
        data-slot="choose-footer"
        className="bg-background sticky bottom-0 flex flex-wrap items-center gap-3 border-t pt-3"
      >
        <span className="text-muted-foreground flex-1 text-[0.8125rem]">
          {count > 0 ? t(KEYS.choose.selected, { count }) : t(KEYS.choose.none)}
        </span>
        <Button
          type="button"
          data-testid={IDS.add}
          aria-disabled={count === 0}
          onClick={() => (count > 0 ? onAdd(ticked) : undefined)}
          className="min-h-12 rounded-xl aria-disabled:opacity-45"
        >
          {count > 0
            ? t(KEYS.choose.add, { count: Math.min(count, PICK_MAX) })
            : t(KEYS.choose.addNone)}
        </Button>
        <div className="flex basis-full justify-between text-[0.8125rem] font-semibold">
          <button
            type="button"
            data-testid={IDS.back}
            onClick={onBack}
            className="text-muted-foreground"
          >
            {t(KEYS.choose.back)}
          </button>
          <button
            type="button"
            data-testid={IDS.shareMore}
            onClick={onShareMore}
            className="text-primary"
          >
            {t(KEYS.choose.shareMore)}
          </button>
        </div>
      </div>
    </div>
  );
}
