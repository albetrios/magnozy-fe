import { isSettingsHash, settingsHashPath } from './settings-hash-grammar.ts';
import type {
  SettingsScope,
  SettingsSection,
  SettingsSectionRef,
} from './settings-sections.ts';
import {
  DEFAULT_SETTINGS,
  SECTIONS_BY_SCOPE,
  SECTIONS_WITH_DETAIL,
} from './settings-sections.ts';

/**
 * Registry-dependent settings-hash parsing. The pure hash *grammar*
 * (`settingsHash`, `isSettingsHash`, `settingsHashPath`, …) lives in the
 * dependency-free `settings-hash-grammar.ts` leaf so entry-resident callers
 * don't pull the section registry + constants into first paint. Only
 * {@link parseSettingsHash} — which needs `SECTIONS_BY_SCOPE` / `DEFAULT_SETTINGS`
 * from `settings-sections.ts` — lives here, and it is imported only by the lazy
 * settings modal. The grammar is re-exported below so existing read-side
 * consumers of this module keep working. routing-and-tenancy.md §7.
 */
export {
  isCanonicalSettingsHash,
  isSettingsHash,
  settingsHash,
  settingsHashPath,
} from './settings-hash-grammar.ts';

function isSectionOf(scope: SettingsScope, section: string): section is SettingsSection {
  return (SECTIONS_BY_SCOPE[scope] as readonly string[]).includes(section);
}

/**
 * Old section names and where they live now (D22): Billing moved from "You" to the
 * workspace, and Integrations became API keys (webhooks below them, D16).
 */
const SECTION_ALIASES: Readonly<Record<string, SettingsSectionRef>> = {
  billing: { scope: 'organization', section: 'billing' },
  integrations: { scope: 'organization', section: 'api-keys' },
};

/** A detail id is an opaque server id: letters, digits, `-` and `_`, at most 64. */
const DETAIL_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

function readDetail(
  section: SettingsSection,
  raw: string | undefined,
): string | undefined {
  if (!raw || !SECTIONS_WITH_DETAIL.includes(section)) return undefined;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return undefined;
  }
  return DETAIL_PATTERN.test(decoded) ? decoded : undefined;
}

/**
 * Parse a location hash. Returns `null` when the hash is not settings-related
 * (modal closed). Malformed scope/section pairs fall back to account/profile;
 * legacy names (`account/billing`, `…/integrations`) resolve to their new homes.
 * A third segment is kept only for a section with a detail page and only when it
 * looks like an id. Context-aware availability (permissions, org type) is applied
 * in {@link resolveSettingsSection} inside the modal.
 */
export function parseSettingsHash(hash: string): SettingsSectionRef | null {
  const h = settingsHashPath(hash);
  if (!isSettingsHash(h)) return null;

  const [, scope, section, detailRaw] = h.split('/');
  if (!section) return DEFAULT_SETTINGS;
  if (scope === 'account' || scope === 'organization') {
    if (isSectionOf(scope, section)) {
      const detail = readDetail(section, detailRaw);
      return detail ? { scope, section, detail } : { scope, section };
    }
    const alias = SECTION_ALIASES[section];
    if (alias) return alias;
    for (const other of ['account', 'organization'] as const) {
      if (isSectionOf(other, section)) return { scope: other, section };
    }
  }
  return DEFAULT_SETTINGS;
}

/** True when the hash opens Settings without naming a section (`#settings`). */
export function isBareSettingsHash(hash: string): boolean {
  const h = settingsHashPath(hash);
  return isSettingsHash(h) && h.split('/').filter(Boolean).length < 3;
}
