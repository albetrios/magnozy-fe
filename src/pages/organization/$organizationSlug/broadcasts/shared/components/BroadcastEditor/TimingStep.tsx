import { useTranslation } from 'react-i18next';

import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';
import { Calendar, Clock, Send } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
  editorChoiceTestId,
} from '../../../broadcasts.constants.ts';
import {
  type EditorValues,
  OPEN_WAIT_DAYS,
  type TimingChoice,
} from '../../broadcast-editor-model.ts';
import { ChoiceCards } from './ChoiceCards.tsx';
import { EditorStep, EditorStepError } from './EditorStep.tsx';
import { SELECT_CLASS } from './MessageCard.tsx';

const KEYS = BROADCASTS_KEYS.editor.timing;

/** The timing values this step edits. */
export type TimingValues = Pick<EditorValues, 'timing' | 'date' | 'time' | 'days'>;

/**
 * Step 3 "When it goes out" (broadcast-editor.md): now, at a date and time
 * (from today, 10:00 by default), or when each chat opens (1–7 days, 3 by
 * default).
 */
export function TimingStep({
  values,
  onChange,
  today,
  error,
}: {
  values: TimingValues;
  onChange: (next: Partial<TimingValues>) => void;
  /** `YYYY-MM-DD`, the date input's minimum. */
  today: string;
  error: string | null;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  return (
    <EditorStep
      id="broadcast-timing"
      icon={Clock}
      title={t(KEYS.title)}
      description={t(KEYS.desc)}
    >
      <ChoiceCards<TimingChoice>
        name="broadcast-timing"
        label={t(KEYS.title)}
        value={values.timing}
        onChange={(timing) => onChange({ timing })}
        choices={[
          {
            value: 'now',
            label: t(KEYS.now),
            hint: t(KEYS.nowHint),
            icon: Send,
            tone: 'sage',
            testId: editorChoiceTestId('timing', 'now'),
          },
          {
            value: 'scheduled',
            label: t(KEYS.scheduled),
            hint: t(KEYS.scheduledHint),
            icon: Calendar,
            tone: 'sky',
            testId: editorChoiceTestId('timing', 'scheduled'),
          },
          {
            value: 'open',
            label: t(KEYS.open),
            hint: t(KEYS.openHint),
            icon: Clock,
            tone: 'butter',
            testId: editorChoiceTestId('timing', 'open'),
          },
        ]}
      />
      {values.timing === 'scheduled' ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="broadcast-date">{t(KEYS.date)}</Label>
            <Input
              id="broadcast-date"
              type="date"
              min={today}
              value={values.date}
              onChange={(event) => onChange({ date: event.target.value })}
              data-testid={BROADCASTS_TEST_IDS.date}
              className="min-h-11 w-full rounded-xl"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="broadcast-time">{t(KEYS.time)}</Label>
            <Input
              id="broadcast-time"
              type="time"
              value={values.time}
              onChange={(event) => onChange({ time: event.target.value })}
              data-testid={BROADCASTS_TEST_IDS.time}
              className="min-h-11 w-full rounded-xl"
            />
          </div>
        </div>
      ) : null}
      {values.timing === 'open' ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="broadcast-days">{t(KEYS.days)}</Label>
          <select
            id="broadcast-days"
            value={values.days}
            onChange={(event) => onChange({ days: Number(event.target.value) })}
            data-testid={BROADCASTS_TEST_IDS.days}
            data-slot="select"
            className={`${SELECT_CLASS} w-fit`}
          >
            {OPEN_WAIT_DAYS.map((days) => (
              <option key={days} value={days}>
                {t(KEYS.day, { count: days })}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {/* The design puts the step's error under the date and time. */}
      <EditorStepError error={error} />
    </EditorStep>
  );
}
