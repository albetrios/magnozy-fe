/**
 * A custom property's key and its options' values, from labels in any language
 * (#51). magnozy-be keeps a key as a lower-case letter then up to 39 letters,
 * digits or `_` (`CONTACT_PROPERTY_KEY_PATTERN`) and an option value as 1–40 of
 * them (`CONTACT_PROPERTY_OPTION_VALUE_PATTERN`); the labels stay as typed.
 */

/** magnozy-be's longest key and option value (`varchar(40)`). */
const KEY_MAX_CHARACTERS = 40;

/** magnozy-be's longest option label (`CONTACT_PROPERTY_OPTION_LABEL_MAX_LENGTH`). */
const OPTION_LABEL_MAX_CHARACTERS = 50;

/** The key of a label with no Latin letter (Gujarati, Arabic, Japanese, …). */
const FALLBACK_KEY = 'property';

/** The value of an option with no Latin letter or digit: `option_` and its position. */
const FALLBACK_OPTION_PREFIX = 'option_';

/** One option of a `one_of` property, as `POST /app/contact-properties` takes it. */
export interface PropertyOption {
  value: string;
  label: string;
}

/**
 * `text`'s Latin letters and digits (accents dropped: `é` → `e`), every run of
 * other characters as one `_`, none at either end.
 */
function snake(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]/)
    .filter(Boolean)
    .join('_');
}

/** A {@link snake} text cut to `max` characters, without the `_` a cut can leave at its end. */
function cut(text: string, max: number): string {
  const head = text.slice(0, max);
  return head.endsWith('_') ? head.slice(0, -1) : head;
}

/** `base` numbered `_<position>`, its end trimmed so the whole stays within 40 characters. */
function numbered(base: string, position: number): string {
  const suffix = `_${position}`;
  return `${cut(base, KEY_MAX_CHARACTERS - suffix.length)}${suffix}`;
}

/** `base`, or `base_2`, `base_3`, … — the first one not `taken`. */
function unique(base: string, taken: ReadonlySet<string>): string {
  let candidate = base;
  let position = 1;
  while (taken.has(candidate)) {
    position += 1;
    candidate = numbered(base, position);
  }
  return candidate;
}

/**
 * A label as a property key: its Latin letters and digits from the first letter
 * on, else `property`; made unique against the account's `taken` keys with
 * `_2`, `_3`, ….
 */
export function propertyKeyOf(
  label: string,
  taken: ReadonlySet<string> = new Set(),
): string {
  const slug = snake(label);
  const start = slug.search(/[a-z]/);
  const base = start === -1 ? '' : cut(slug.slice(start), KEY_MAX_CHARACTERS);
  return unique(base || FALLBACK_KEY, taken);
}

/**
 * A comma-separated options line as `one_of` options: each label once (in any
 * case, as magnozy-be wants), its value the label's key form, else `option_`
 * and its position, made unique with `_2`, `_3`, ….
 */
export function propertyOptionsOf(line: string): PropertyOption[] {
  const labels = new Set<string>();
  const values = new Set<string>();
  const options: PropertyOption[] = [];
  for (const part of line.split(',')) {
    const label = part.trim().slice(0, OPTION_LABEL_MAX_CHARACTERS).trimEnd();
    const labelKey = label.toLowerCase();
    if (!label || labels.has(labelKey)) continue;
    labels.add(labelKey);
    const base =
      cut(snake(label), KEY_MAX_CHARACTERS) ||
      `${FALLBACK_OPTION_PREFIX}${options.length + 1}`;
    const value = unique(base, values);
    values.add(value);
    options.push({ value, label });
  }
  return options;
}
