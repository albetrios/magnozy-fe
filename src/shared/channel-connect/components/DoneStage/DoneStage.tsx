import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import type { PickResult } from '@/shared/channel-connect/connect-api.ts';
import { handleOf, pickSummary } from '@/shared/channel-connect/connect-model.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Check } from '@/shared/icons/index.ts';

/**
 * Props for the connect flow's Done stage: the accounts picked or reconnected, those
 * still to add, and its follow-up actions.
 */
export interface DoneStageProps {
  picked: readonly PickResult[];
  /** Reconnected accounts, when the login reconnected a business instead. */
  reconnected: number | null;
  /** Accounts over 10, still to add. */
  later: readonly string[];
  onOpen: () => void;
  onAnother: () => void;
  onClose: () => void;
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

const nameOf = (item: PickResult) =>
  handleOf({ username: item.handle, providerAccountId: item.providerAccountId });

/** Done: what was added (and not), then build, connect another, or close. */
export function DoneStage({
  picked,
  reconnected,
  later,
  onOpen,
  onAnother,
  onClose,
  inline,
}: DoneStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const { added, skipped } = pickSummary(picked);
  const first = added[0];
  let title = t(KEYS.done.titleMany, { count: added.length });
  let sub = t(KEYS.done.subMany);
  if (reconnected !== null) {
    title = t(KEYS.done.titleReconnect);
    sub = t(KEYS.done.subReconnect, { count: reconnected });
  } else if (added.length === 1 && first) {
    title = t(KEYS.done.titleOne, { handle: nameOf(first) });
    sub = t(KEYS.done.subOne);
  }

  return (
    <div
      role="group"
      className="flex flex-col gap-5"
      data-testid={IDS.stage('done')}
      onMouseEnter={inline?.onHold}
      onFocus={inline?.onHold}
    >
      <StageHeader
        kicker={t(KEYS.done.connected)}
        title={title}
        lead={sub}
        icon={<Check />}
        tint={TONE_CLASSES.mint.surface}
      />
      {added.length > 1 ? (
        <ul className="flex flex-col gap-1.5 text-sm">
          {added.map((item) => (
            <li
              key={item.providerAccountId}
              className="flex items-center gap-2 font-semibold"
            >
              <Check aria-hidden className="text-success size-4" />
              {nameOf(item)}
            </li>
          ))}
        </ul>
      ) : null}
      {skipped.length + later.length > 0 ? (
        <div className="text-[0.8125rem]">
          <p className="font-semibold">
            {t(KEYS.done.notAdded, { count: skipped.length + later.length })}
          </p>
          <ul className="text-muted-foreground mt-1 flex flex-col gap-1">
            {skipped.map((item) => (
              <li key={item.providerAccountId}>
                {nameOf(item)} · {t(skippedKey(item.result))}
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
          <Button
            type="button"
            data-testid={IDS.doneOpen}
            onClick={onOpen}
            className="min-h-12 rounded-xl"
          >
            {inline.continueLabel}
          </Button>
          {inline.status}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {first ? (
            <Button
              type="button"
              data-testid={IDS.doneOpen}
              onClick={onOpen}
              className="min-h-12 rounded-xl"
            >
              {added.length === 1
                ? t(KEYS.done.build)
                : t(KEYS.done.startWith, { handle: nameOf(first) })}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            data-testid={IDS.doneAnother}
            onClick={onAnother}
            className="min-h-11 rounded-xl"
          >
            {t(KEYS.done.another)}
          </Button>
          <Button
            type="button"
            variant="outline"
            data-testid={IDS.doneClose}
            onClick={onClose}
            className="min-h-11 rounded-xl"
          >
            {t(KEYS.done.close)}
          </Button>
        </div>
      )}
    </div>
  );
}
