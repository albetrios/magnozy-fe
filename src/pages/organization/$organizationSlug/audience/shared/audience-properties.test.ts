import { describe, expect, it } from 'vitest';

import {
  propertyKeyOf,
  propertyOptionsOf,
  RESERVED_PROPERTY_KEYS,
  SECRET_FIELD_NAMES,
  SECRET_KEY_FRAGMENTS,
} from './audience-properties.ts';

/** magnozy-be's rules (`CONTACT_PROPERTY_KEY_PATTERN`, `CONTACT_PROPERTY_OPTION_VALUE_PATTERN`). */
const KEY_RULE = /^[a-z][a-z0-9_]{0,39}$/;
const OPTION_VALUE_RULE = /^[a-z0-9_]{1,40}$/;

describe('propertyKeyOf', () => {
  it('derives a key from a Latin label', () => {
    expect(propertyKeyOf('Plan interest!')).toBe('plan_interest');
    expect(propertyKeyOf('Café préféré')).toBe('cafe_prefere');
    expect(propertyKeyOf('2nd plan')).toBe('nd_plan');
    expect(propertyKeyOf('42')).toBe('property');
  });

  it('keys a label with no Latin letters as property, then property_2, property_3 (#51)', () => {
    expect(propertyKeyOf('સ્તર')).toBe('property');
    expect(propertyKeyOf('શહેર', new Set(['property']))).toBe('property_2');
    expect(propertyKeyOf('المدينة', new Set(['property', 'property_2']))).toBe(
      'property_3',
    );
    expect(propertyKeyOf('Plan', new Set(['plan']))).toBe('plan_2');
  });

  it('keeps a numbered key within magnozy-be’s 40 characters', () => {
    const long = 'a'.repeat(39) + ' b';
    const first = propertyKeyOf(long);
    expect(first).toBe('a'.repeat(39));
    const second = propertyKeyOf(long, new Set([first]));
    expect(second).toBe(`${'a'.repeat(38)}_2`);
    for (const key of [first, second]) expect(key).toMatch(KEY_RULE);
    // A cut that would end on `_` drops it before the number.
    expect(propertyKeyOf(`${'a'.repeat(37)} bc`, new Set([`${'a'.repeat(37)}_bc`]))).toBe(
      `${'a'.repeat(37)}_2`,
    );
  });
});

describe('propertyKeyOf › keys magnozy-be refuses (#51)', () => {
  it('numbers a key that is one of the export’s columns', () => {
    expect(propertyKeyOf('Email')).toBe('email_2');
    expect(propertyKeyOf('Phone')).toBe('phone_2');
    expect(propertyKeyOf('Tags')).toBe('tags_2');
    expect(propertyKeyOf('Comments')).toBe('comments_2');
    expect(propertyKeyOf('E-mail', new Set(['email_2']))).toBe('e_mail');
    expect(propertyKeyOf('Email', new Set(['email_2']))).toBe('email_3');
    expect(propertyKeyOf('Download URL')).toBe('download_url_2');
  });

  it('takes out a fragment that reads as a secret', () => {
    expect(propertyKeyOf('Discount token')).toBe('discount');
    expect(propertyKeyOf('Password hint')).toBe('hint');
    expect(propertyKeyOf('Coupon secret code')).toBe('coupon_code');
    expect(propertyKeyOf('API key')).toBe('property');
    expect(propertyKeyOf('Session ID', new Set(['property']))).toBe('property_2');
    // The words either side of a fragment can make another one.
    expect(propertyKeyOf('API token key')).toBe('property');
  });

  it('never answers a key magnozy-be refuses', () => {
    const labels = [
      ...RESERVED_PROPERTY_KEYS,
      ...SECRET_FIELD_NAMES,
      ...SECRET_KEY_FRAGMENTS,
      'my jwt',
      'Cookie consent',
      'credentials list',
    ];
    for (const label of labels) {
      const key = propertyKeyOf(label.replaceAll('_', ' '));
      expect(key).toMatch(KEY_RULE);
      expect(RESERVED_PROPERTY_KEYS as readonly string[]).not.toContain(key);
      expect(SECRET_FIELD_NAMES as readonly string[]).not.toContain(key);
      for (const fragment of SECRET_KEY_FRAGMENTS) expect(key).not.toContain(fragment);
    }
  });

  it('keeps magnozy-be’s lists', () => {
    // magnozy-be src/domains/app/sub-domains/contact/contact-property/contact-property.constants.ts
    // › CONTACT_PROPERTY_RESERVED_KEYS
    expect(RESERVED_PROPERTY_KEYS).toEqual([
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
    ]);
    // magnozy-be src/shared/utils/idempotency/idempotency-fingerprint.util.ts
    // › IDEMPOTENCY_SECRET_RESPONSE_FIELD_NAMES (read by isSecretResponseFieldName)
    expect(SECRET_FIELD_NAMES).toEqual([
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
    ]);
    // magnozy-be src/shared/utils/security/sensitive-redaction.util.ts › SECRET_KEY_FRAGMENTS
    // (isSecretKey: a case-insensitive substring test)
    expect(SECRET_KEY_FRAGMENTS).toEqual([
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
    ]);
  });
});

describe('propertyOptionsOf', () => {
  it('keeps each label once, in any case, and skips empty parts', () => {
    expect(propertyOptionsOf('Starter, Pro, , pro')).toEqual([
      { value: 'starter', label: 'Starter' },
      { value: 'pro', label: 'Pro' },
    ]);
  });

  it('gives an option with no Latin letters option_<position> (#51)', () => {
    expect(propertyOptionsOf('Gold, ચાંદી, સોનું')).toEqual([
      { value: 'gold', label: 'Gold' },
      { value: 'option_2', label: 'ચાંદી' },
      { value: 'option_3', label: 'સોનું' },
    ]);
    expect(propertyOptionsOf('金, 銀').map((option) => option.value)).toEqual([
      'option_1',
      'option_2',
    ]);
  });

  it('numbers two labels that make the same value', () => {
    const options = propertyOptionsOf('Gold ચાંદી, Gold સોનું, Option 2, ભાગ');
    expect(options.map((option) => option.value)).toEqual([
      'gold',
      'gold_2',
      'option_2',
      'option_4',
    ]);
    expect(options.map((option) => option.label)).toEqual([
      'Gold ચાંદી',
      'Gold સોનું',
      'Option 2',
      'ભાગ',
    ]);
    for (const option of options) expect(option.value).toMatch(OPTION_VALUE_RULE);
  });

  it('numbers a fallback value another option already took', () => {
    expect(propertyOptionsOf('Option 1, ચાંદી').map((option) => option.value)).toEqual([
      'option_1',
      'option_2',
    ]);
    expect(propertyOptionsOf('ચાંદી, Option 1').map((option) => option.value)).toEqual([
      'option_1',
      'option_1_2',
    ]);
  });
});
