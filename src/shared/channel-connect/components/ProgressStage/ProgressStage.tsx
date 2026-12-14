import { cn } from '@/lib/utils.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { Check, Zap } from '@/shared/icons/index.ts';

/**
 * One checklist row of a connect progress stage: its label and whether it is done. A row
 * that is not done is the active one when it is the first not done; later ones wait.
 */
export interface ProgressRow {
  id: string;
  label: string;
  /** A muted word at the row's end ("Adding"). */
  note?: string;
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

/** Pure: a row's state from whether it is done and whether it is the active one. */
function stateOf(done: boolean, active: boolean): 'done' | 'active' | 'waiting' {
  if (done) return 'done';
  return active ? 'active' : 'waiting';
}

/** A row's mark: a green check (done), a spinner (active) or a dashed circle (waiting). */
function RowMark({ state }: { state: 'done' | 'active' | 'waiting' }) {
  if (state === 'done') {
    return (
      <span
        aria-hidden
        data-slot="pill"
        className="bg-success-tint text-success flex size-5.5 flex-none items-center justify-center rounded-full"
      >
        <Check className="size-3.25" />
      </span>
    );
  }
  if (state === 'active') return <Spinner aria-hidden className="size-5.5 flex-none" />;
  return (
    <span
      aria-hidden
      data-slot="pill"
      className="border-muted-foreground/50 size-5.5 flex-none rounded-full border-[1.5px] border-dashed"
    />
  );
}

/**
 * The grant and connecting stages (connect-instagram.md › Grant, Connecting): a centred
 * lavender tile, the title and lead, and one bordered box whose rows tick one by one
 * (not closable).
 */
export function ProgressStage({ kicker, title, lead, rows, testId }: ProgressStageProps) {
  const active = rows.findIndex((row) => !row.done);
  return (
    <div className="flex flex-col gap-5" data-testid={testId} aria-busy>
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[.08em] uppercase">
          {kicker}
        </p>
        {/* The tile inside the progress ring (H:8380 back stage). */}
        <span aria-hidden className="relative flex size-15 items-center justify-center">
          <span
            data-slot="pill"
            className="border-border border-t-foreground absolute inset-0 -rotate-45 rounded-full border-2"
          />
          <span className="bg-tone-lavender text-tone-lavender-foreground flex size-10 items-center justify-center rounded-xl [&_svg]:size-5">
            <Zap />
          </span>
        </span>
        <StageHeader layout="center" kicker={null} title={title} lead={lead} />
      </div>
      <ul
        data-slot="card"
        aria-live="polite"
        className="bg-tone-lavender-tint divide-y rounded-2xl border px-4"
      >
        {rows.map((row, index) => {
          const state = stateOf(row.done, index === active);
          return (
            <li
              key={row.id}
              data-state={state}
              className={cn(
                'flex min-h-12 items-center gap-3 text-[0.875rem] font-semibold',
                state === 'waiting' && 'text-muted-foreground',
              )}
            >
              <RowMark state={state} />
              <span className="min-w-0 flex-1 truncate">{row.label}</span>
              {row.note ? (
                <span className="text-muted-foreground text-xs font-medium">
                  {row.note}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
