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

/**
 * The keys magnozy-be keeps for the contact export's fixed columns
 * (`CONTACT_PROPERTY_RESERVED_KEYS`): a property key equal to one is refused
 * with 400 `contactPropertyKeyReserved`.
 */
export const RESERVED_PROPERTY_KEYS = [
  'username',
  'full_name',
  'email',
  'phone',
  'followers_count',
  'is_following_account',
  'is_followed_by_account',
  'tags',
  'came_in_via',
  'first_seen_at',
  'last_message_received_at',
  'messages_sent',
  'comments',
  'automations_triggered',
] as const;

/**
 * The response field names magnozy-be's idempotency cache treats as secrets
 * (`IDEMPOTENCY_SECRET_RESPONSE_FIELD_NAMES`): a property key equal to one is
 * refused with 400 `contactPropertyKeySecret`.
 */
export const SECRET_FIELD_NAMES = [
  'access_token',
  'raw_key',
  'mfa_session_token',
  'refresh_token',
  'recovery_codes',
  'download_url',
  'upload_url',
  'file_url',
  'thumbnail_url',
  'encrypted_access_token',
] as const;

/**
 * The fragments that make a name read as a secret (`SECRET_KEY_FRAGMENTS`): a
 * property key that contains one anywhere is refused with 400
 * `contactPropertyKeySecret` (`isSecretKey`, a substring test).
 */
export const SECRET_KEY_FRAGMENTS = [
  'authorization',
  'password',
  'passwd',
  'secret',
  'token',
  'cookie',
  'api_key',
  'apikey',
  'api-key',
  'raw_key',
  'rawkey',
  'access_key_id',
  'private_key',
  'encryption_key',
  'session_id',
  'jwt',
  'credential',
] as const;

/** The keys magnozy-be refuses as they are, whatever the account already has. */
const REFUSED_KEYS: ReadonlySet<string> = new Set([
  ...RESERVED_PROPERTY_KEYS,
  ...SECRET_FIELD_NAMES,
]);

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

/**
 * A {@link snake} text with every {@link SECRET_KEY_FRAGMENTS} fragment taken
 * out (`discount_token` → `discount`), until none is left: the words either
 * side of one can join into another (`api_token_key` → `api_key` → ``).
 */
function withoutSecrets(text: string): string {
  let rest = text;
  for (;;) {
    const fragment = SECRET_KEY_FRAGMENTS.find((part) => rest.includes(part));
    if (fragment === undefined) return rest;
    rest = rest.replaceAll(fragment, '_').split('_').filter(Boolean).join('_');
  }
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
 * on, without a fragment magnozy-be reads as a secret, else `property`; made
 * unique with `_2`, `_3`, … against the account's `taken` keys and the keys
 * magnozy-be refuses as they are (`Email` → `email_2`).
 */
export function propertyKeyOf(
  label: string,
  taken: ReadonlySet<string> = new Set(),
): string {
  const slug = withoutSecrets(snake(label));
  const start = slug.search(/[a-z]/);
  const base = start === -1 ? '' : cut(slug.slice(start), KEY_MAX_CHARACTERS);
  return unique(base || FALLBACK_KEY, new Set([...REFUSED_KEYS, ...taken]));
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
