import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { AlertCircle, Check, Clock, Zap } from '@/shared/icons/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import type { EditorValues } from '../../broadcast-editor-model.ts';
import type { AudienceCount, Segment } from '../../broadcasts-contracts.ts';
import { notesOf, peopleOf, toLine, whenLine } from './editor-summary.ts';
import { EditorStep } from './EditorStep.tsx';
import { useSummaryFormat } from './use-summary-format.ts';

const KEYS = BROADCASTS_KEYS.editor.summary;

/**
 * The reach notes as the design's tinted callouts (prototype "Before it goes
 * out"): the 24-hour window sky, the recent-broadcast skip butter, the
 * in-automation skip lilac — each a soft card with its icon on a tone disc.
 */
const NOTE_LOOKS = [
  { icon: Clock, card: 'bg-tone-sky/45', disc: 'bg-tone-sky text-tone-sky-foreground' },
  {
    icon: AlertCircle,
    card: 'bg-tone-butter/45',
    disc: 'bg-tone-butter text-tone-butter-foreground',
  },
  {
    icon: Zap,
    card: 'bg-tone-lavender/45',
    disc: 'bg-tone-lavender text-tone-lavender-foreground',
  },
] as const;

/**
 * Step 4 "Before it goes out" (broadcast-editor.md): the account it sends
 * from, To · Messages · When, and the reach notes.
 */
export function SummaryStep({
  values,
  count,
  segments,
  handle,
}: {
  values: EditorValues;
  count: AudienceCount | undefined;
  segments: readonly Segment[];
  handle: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const format = useSummaryFormat();
  // The messages the broadcast holds, written or not (the prototype counts its cards).
  const messageCount = values.messages.length;
  const notes = notesOf(t, values, count, format);
  const rows = [
    {
      key: 'to',
      label: t(KEYS.to),
      value: toLine(t, values, segments, peopleOf(t, count, format)),
    },
    {
      key: 'messages',
      label: t(KEYS.messages),
      value: t(KEYS.messageCount, { count: messageCount }),
    },
    { key: 'when', label: t(KEYS.when), value: whenLine(t, values, format) },
  ];
  return (
    <EditorStep
      id="broadcast-summary"
      node="middle"
      icon={Check}
      title={t(KEYS.title)}
      description={t(KEYS.from, { handle })}
    >
      <dl
        data-slot="summary-card"
        className="border-border bg-card flex flex-col gap-1.5 rounded-2xl border p-3 text-sm"
      >
        {rows.map((row) => (
          <div key={row.key} className="flex gap-3">
            <dt className="text-muted-foreground flex-[0_0_5.5em] font-semibold">
              {row.label}
            </dt>
            <dd className="min-w-0 flex-1 font-semibold wrap-anywhere">{row.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-col gap-2">
        {notes.map((note, index) => {
          // Without a count the window note is left out: the others keep their looks.
          const look =
            NOTE_LOOKS[index + NOTE_LOOKS.length - notes.length] ?? NOTE_LOOKS[0];
          const Icon = look.icon;
          return (
            <li
              key={note}
              data-slot="summary-note"
              className={cn(
                'text-foreground flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-[0.8125rem]',
                look.card,
              )}
            >
              <span
                aria-hidden
                data-slot="pill"
                className={cn(
                  'flex size-6 flex-none items-center justify-center rounded-full',
                  look.disc,
                )}
              >
                <Icon className="size-3.5" />
              </span>
              <span className="min-w-0 pt-0.5">{note}</span>
            </li>
          );
        })}
      </ul>
    </EditorStep>
  );
}
