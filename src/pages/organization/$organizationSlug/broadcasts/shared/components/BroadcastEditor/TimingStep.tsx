import { useTranslation } from 'react-i18next';

import { OptionSelect } from '@/shared/components/OptionSelect/index.ts';
import { DatePicker, TimePicker } from '@/shared/components/Picker/index.ts';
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
            <DatePicker
              id="broadcast-date"
              value={values.date || null}
              min={today}
              today={today}
              future={365}
              size="md"
              label={t(KEYS.date)}
              onChange={(date) => onChange({ date: date ?? '' })}
              testId={BROADCASTS_TEST_IDS.date}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="broadcast-time">{t(KEYS.time)}</Label>
            <TimePicker
              id="broadcast-time"
              value={values.time || null}
              from="00:00"
              to="23:45"
              step={15}
              label={t(KEYS.time)}
              onChange={(time) => onChange({ time })}
              testId={BROADCASTS_TEST_IDS.time}
            />
          </div>
        </div>
      ) : null}
      {values.timing === 'open' ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="broadcast-days">{t(KEYS.days)}</Label>
          <OptionSelect
            id="broadcast-days"
            value={String(values.days)}
            options={OPEN_WAIT_DAYS.map((days) => ({
              value: String(days),
              label: t(KEYS.day, { count: days }),
            }))}
            onChange={(days) => onChange({ days: Number(days) })}
            testId={BROADCASTS_TEST_IDS.days}
            className="w-fit min-w-40"
          />
        </div>
      ) : null}
      {/* The design puts the step's error under the date and time. */}
      <EditorStepError error={error} />
    </EditorStep>
  );
}
