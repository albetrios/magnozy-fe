import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select.tsx';

/** One choice of an {@link OptionSelect}. */
export interface SelectOption {
  value: string;
  label: string;
}

/** Props for {@link OptionSelect}. */
export interface OptionSelectProps {
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  /** A first choice meaning "no value" (`''`), e.g. "Any post". */
  emptyLabel?: string;
  id?: string;
  'aria-label'?: string;
  testId?: string;
  /** Classes for the trigger. */
  className?: string;
}

/** Radix forbids an empty item value, so the "no value" choice uses this one. */
const EMPTY_VALUE = '__empty__';

/**
 * A themed single-choice dropdown over a plain list of options: the shared
 * shadcn `Select` in place of a native `<select>`. `''` is the empty choice.
 */
export function OptionSelect({
  value,
  options,
  onChange,
  emptyLabel,
  id,
  'aria-label': ariaLabel,
  testId,
  className,
}: OptionSelectProps) {
  const current = value === '' && emptyLabel ? EMPTY_VALUE : value;
  return (
    <Select
      value={current}
      onValueChange={(next) => onChange(next === EMPTY_VALUE ? '' : next)}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        data-testid={testId}
        className={className}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {emptyLabel ? <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem> : null}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
