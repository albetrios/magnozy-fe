import { useTranslation } from 'react-i18next';

import { DatePicker } from '@/shared/components/Picker/index.ts';
import { Input } from '@/shared/components/ui/input.tsx';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { ContactProperty } from '../../../shared/audience-contracts.ts';
import { ChoiceChips } from '../../../shared/components/ChoiceChips/index.ts';
import { contactPropertyTestId } from '../../contact-id.constants.ts';

const KEYS = AUDIENCE_KEYS.contact.properties;

/** A saved value: text, number, yes / no, a date or an option value; `null` clears it. */
export type PropertyValue = string | number | boolean | null;

/** The value as the text field holds it. */
function fieldText(value: string | number | boolean | undefined): string {
  if (value === undefined || typeof value === 'boolean') return '';
  return String(value);
}

/**
 * One custom property's field (contact-detail.md › Forms 2–3): text, number
 * and date inputs save when they lose focus (or change, for a date); yes / no
 * and list properties are chips with "Not set". A viewer sees it read-only.
 */
export function PropertyField({
  property,
  value,
  canWrite,
  onSave,
}: {
  property: ContactProperty;
  value: string | number | boolean | undefined;
  canWrite: boolean;
  onSave: (value: PropertyValue) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const testId = contactPropertyTestId(property.key);
  if (property.type === 'yes_no' || property.type === 'one_of') {
    const options =
      property.type === 'yes_no'
        ? [
            { value: 'yes', label: t(KEYS.yes) },
            { value: 'no', label: t(KEYS.no) },
          ]
        : (property.options ?? []);
    let current = '';
    if (typeof value === 'boolean') current = value ? 'yes' : 'no';
    else if (typeof value === 'string') current = value;
    if (!canWrite) {
      const label = options.find((option) => option.value === current)?.label;
      return <span className="font-semibold">{label ?? t(KEYS.notSet)}</span>;
    }
    return (
      <ChoiceChips
        label={property.label}
        value={current}
        choices={[{ value: '', label: t(KEYS.notSet) }, ...options]}
        testIdPrefix={testId}
        onChange={(next) => {
          if (next === '') onSave(null);
          else if (property.type === 'yes_no') onSave(next === 'yes');
          else onSave(next);
        }}
      />
    );
  }
  const commit = (raw: string) => {
    const text = raw.trim();
    if (text === fieldText(value)) return;
    if (text === '') onSave(null);
    else onSave(property.type === 'number' ? Number(text) : text);
  };
  if (property.type === 'date') {
    return (
      <DatePicker
        value={fieldText(value) || null}
        onChange={(date) => onSave(date)}
        label={property.label}
        placeholder={t(KEYS.notSet)}
        past={3650}
        future={3650}
        clearable
        disabled={!canWrite}
        testId={testId}
        className="w-44 max-w-[55%]"
      />
    );
  }
  return (
    <Input
      key={fieldText(value)}
      type={property.type === 'number' ? 'number' : 'text'}
      defaultValue={fieldText(value)}
      readOnly={!canWrite}
      aria-label={property.label}
      placeholder={t(KEYS.notSet)}
      data-testid={testId}
      onBlur={(event) => commit(event.target.value)}
      className="h-9 w-44 max-w-[55%]"
    />
  );
}
