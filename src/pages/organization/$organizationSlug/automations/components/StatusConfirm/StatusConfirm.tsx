import { type ReactNode, useId } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Checkbox } from '@/shared/components/ui/checkbox.tsx';
import { ToggleGroup, ToggleGroupItem } from '@/shared/components/ui/toggle-group.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  AlertCircle,
  type AppIcon,
  MessageSquareReply,
  PauseGlyph,
  Zap,
} from '@/shared/icons/index.ts';

import {
  ANSWER_MISSED_DAYS,
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { PendingAction } from '../../hooks/useRowActions/index.ts';
import { notReadyReason } from './not-ready-reason.ts';

/**
 * Props for the confirm a row action waits on: the pending action, the keep-follow-ups
 * choice, the "Answer missed comments" days and its close and confirm handlers.
 */
export interface StatusConfirmProps {
  pending: PendingAction | null;
  /** Set while the account is paused: no confirm may then say the automation answers (AU-S1). */
  pausedNote?: string | null;
  keepFollowUps: boolean;
  onKeepFollowUps: (keep: boolean) => void;
  /** How many days "Answer missed comments" reads back (1–7). */
  answerMissedDays: number;
  onAnswerMissedDays: (days: number) => void;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

/**
 * The prototype's sticker per confirm (index.html `ask`): a bolt on butter for go live, resume
 * and "can't go live yet"; pause on blush; the danger alert on blush for delete.
 */
const ICON_OF: Record<
  PendingAction['kind'],
  { icon: AppIcon; tone: 'butter' | 'blush' }
> = {
  goLive: { icon: Zap, tone: 'butter' },
  resume: { icon: Zap, tone: 'butter' },
  notReady: { icon: Zap, tone: 'butter' },
  pause: { icon: PauseGlyph, tone: 'blush' },
  delete: { icon: AlertCircle, tone: 'blush' },
  answerMissed: { icon: MessageSquareReply, tone: 'butter' },
};

/** The day choices "Answer missed comments" offers, 1 to 7. */
const DAY_CHOICES = Array.from(
  { length: ANSWER_MISSED_DAYS.max - ANSWER_MISSED_DAYS.min + 1 },
  (_, index) => ANSWER_MISSED_DAYS.min + index,
);

/** Pure: pause's words — a paused account's automation is not said to stop answering: it does not. */
function pauseBodyKey(pausedNote: string | null | undefined): string {
  return pausedNote ? KEYS.confirm.pause.bodyAccountPaused : KEYS.confirm.pause.body;
}

/** The paused account, on a line of its own under a confirm that promises messages. */
function PausedLine({ note }: { note: string | null | undefined }) {
  return note ? <span className="mt-2 block font-semibold">{note}</span> : null;
}

/** Pure: whether a confirm says the automation starts answering — what a paused account holds back. */
function startsAnswering(kind: PendingAction['kind']): boolean {
  return kind === 'goLive' || kind === 'resume';
}

/**
 * The confirm every row action waits on (automations.md › Confirms): go live, resume, pause
 * (red, with "Keep follow-ups already on the way — they wait and go out when it’s on again" in its own box, on by default →
 * `mode: keep`), delete (red, Undo afterwards), "can't go live yet" (opens the editor) and
 * "Answer missed comments" (how many days back, 1–7, 7 by default).
 */
export function StatusConfirm({
  pending,
  pausedNote,
  keepFollowUps,
  onKeepFollowUps,
  answerMissedDays,
  onAnswerMissedDays,
  onClose,
  onConfirm,
}: StatusConfirmProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const { formatNumber } = useLocaleFormat();
  const keepId = useId();
  const daysId = useId();
  const kind = pending?.kind ?? 'goLive';
  const name = pending?.row.name ?? '';
  const copy = KEYS.confirm[kind];

  let description: ReactNode =
    (startsAnswering(kind) && pausedNote) || t(copy.body, { name });
  if (pending?.kind === 'notReady') {
    description = t(KEYS.confirm.notReady.body, {
      reason: notReadyReason(pending.problems, t(KEYS.confirm.notReady.noKeywords)),
    });
  } else if (pending?.kind === 'pause') {
    description = (
      <>
        {t(pauseBodyKey(pausedNote))}
        <span
          data-slot="card"
          className="bg-card text-foreground mt-3.5 flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-start text-sm font-semibold"
        >
          <Checkbox
            id={keepId}
            checked={keepFollowUps}
            onCheckedChange={(checked) => onKeepFollowUps(checked === true)}
            data-testid={IDS.pauseKeep}
          />
          <label htmlFor={keepId}>{t(KEYS.confirm.pause.keep)}</label>
        </span>
      </>
    );
  } else if (pending?.kind === 'answerMissed') {
    description = (
      <>
        {t(KEYS.confirm.answerMissed.body)}
        <PausedLine note={pausedNote} />
        <span className="text-foreground mt-3.5 block text-sm font-semibold" id={daysId}>
          {t(KEYS.confirm.answerMissed.days)}
        </span>
        <ToggleGroup
          type="single"
          spacing={1}
          value={String(answerMissedDays)}
          aria-labelledby={daysId}
          data-testid={IDS.answerMissedDays}
          onValueChange={(next) => {
            if (next) onAnswerMissedDays(Number(next));
          }}
          className="mt-2 grid w-full grid-cols-7 gap-1"
        >
          {DAY_CHOICES.map((day) => (
            <ToggleGroupItem
              key={day}
              value={String(day)}
              data-testid={IDS.answerMissedDay(day)}
              className="bg-background hover:bg-muted hover:text-foreground data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-9 w-full min-w-0 rounded-md border px-0 text-sm tabular-nums"
            >
              {formatNumber(day)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span className="mt-2 block text-xs">{t(KEYS.confirm.answerMissed.limit)}</span>
      </>
    );
  }

  return (
    <ConfirmDialog
      open={pending !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t(copy.title, { name })}
      description={description}
      confirmLabel={t(copy.action)}
      cancelLabel={'cancel' in copy ? t(copy.cancel) : undefined}
      destructive={kind === 'delete' || kind === 'pause'}
      icon={ICON_OF[kind].icon}
      iconTone={ICON_OF[kind].tone}
      testIds={{ dialog: `automations-confirm-${kind}` }}
      onConfirm={onConfirm}
    />
  );
}
