import { useTranslation } from 'react-i18next';

import { Check, Clock, TriangleAlert, Zap } from '@/shared/icons/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import type { EditorValues } from '../../broadcast-editor-model.ts';
import type { AudienceCount, Segment } from '../../broadcasts-contracts.ts';
import { notesOf, peopleOf, toLine, whenLine } from './editor-summary.ts';
import { EditorStep } from './EditorStep.tsx';
import { useSummaryFormat } from './use-summary-format.ts';

const KEYS = BROADCASTS_KEYS.editor.summary;

const NOTE_ICONS = [Clock, TriangleAlert, Zap] as const;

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
      <dl className="bg-muted flex flex-col gap-1.5 rounded-2xl p-3 text-sm">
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
        {notesOf(t, values, count, format).map((note, index) => {
          const Icon = NOTE_ICONS[index] ?? Clock;
          return (
            <li
              key={note}
              className="text-caption text-muted-foreground flex items-start gap-2"
            >
              <Icon aria-hidden className="mt-0.5 size-3.5 flex-none" />
              {note}
            </li>
          );
        })}
      </ul>
    </EditorStep>
  );
}
