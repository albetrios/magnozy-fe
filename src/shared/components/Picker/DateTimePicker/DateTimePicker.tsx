import { cn } from '@/lib/utils.ts';
import { civilDateOf } from '@/shared/api/app/app-time.ts';
import { DatePicker } from '@/shared/components/Picker/DatePicker/index.ts';
import { TimePicker } from '@/shared/components/Picker/TimePicker/index.ts';

import { splitDateTime } from './date-time.ts';

/** Props for {@link DateTimePicker}. */
export interface DateTimePickerProps {
  /** The picked moment as `YYYY-MM-DDTHH:mm` (the old `datetime-local` value), or `''`. */
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the date half. */
  dateLabel?: string;
  /** Accessible name of the time half. */
  timeLabel?: string;
  /** Earliest date allowed, `YYYY-MM-DD`. */
  min?: string;
  invalid?: boolean;
  disabled?: boolean;
  /** Id for the date half, so a `<Label htmlFor>` points at it. */
  id?: string;
  testId?: string;
  className?: string;
}

/** Time used when a date is picked before any time. */
const DEFAULT_TIME = '09:00';

/**
 * A date and a time picked with the themed pickers, in place of the native
 * `datetime-local` input. Reads and writes the same `YYYY-MM-DDTHH:mm` string.
 *
 * @remarks
 * The value is this device's local time, as `datetime-local` is, so "Today" is this device's day
 * and not the organization's, the `DatePicker` default (bug 25).
 */
export function DateTimePicker({
  value,
  onChange,
  dateLabel,
  timeLabel,
  min,
  invalid,
  disabled,
  id,
  testId = 'date-time-picker',
  className,
}: DateTimePickerProps) {
  const { date, time } = splitDateTime(value);
  return (
    <div className={cn('grid min-w-0 grid-cols-2 gap-2 sm:max-w-md', className)}>
      <DatePicker
        id={id}
        value={date}
        label={dateLabel}
        min={min}
        today={civilDateOf(new Date())}
        future={730}
        invalid={invalid}
        disabled={disabled}
        size="md"
        testId={`${testId}-date`}
        onChange={(next) => onChange(next ? `${next}T${time ?? DEFAULT_TIME}` : '')}
      />
      <TimePicker
        value={time}
        label={timeLabel}
        from="00:00"
        to="23:45"
        step={15}
        invalid={invalid}
        disabled={disabled || !date}
        testId={`${testId}-time`}
        onChange={(next) => date && onChange(`${date}T${next}`)}
      />
    </div>
  );
}
