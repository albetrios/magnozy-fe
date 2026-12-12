import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { CheckCircle, LinkIcon } from '@/shared/icons/index.ts';

/** One checklist row of a connect progress stage: its label and whether it is done. */
export interface ProgressRow {
  id: string;
  label: string;
  done: boolean;
}

/**
 * Props for the connect flow's progress stages: the kicker, title, lead line, checklist
 * rows and test id.
 */
export interface ProgressStageProps {
  kicker: string;
  title: string;
  lead?: string;
  rows: readonly ProgressRow[];
  testId: string;
}

/** The grant and connecting stages: a checklist ticking row by row (not closable). */
export function ProgressStage({ kicker, title, lead, rows, testId }: ProgressStageProps) {
  return (
    <div className="flex flex-col gap-5" data-testid={testId} aria-busy>
      <StageHeader
        kicker={kicker}
        title={title}
        lead={lead}
        icon={<LinkIcon />}
        tint={TONE_CLASSES.lavender.surface}
      />
      <ul className="flex flex-col gap-2" aria-live="polite">
        {rows.map((row) => (
          <li
            key={row.id}
            data-slot="card"
            className="bg-card flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-semibold"
          >
            {row.done ? (
              <CheckCircle aria-hidden className="text-success size-4.5" />
            ) : (
              <Spinner aria-hidden className="size-4.5" />
            )}
            {row.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
