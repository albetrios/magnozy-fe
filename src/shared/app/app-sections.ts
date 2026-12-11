import { type Section, SECTION_VALUES } from '@/shared/api/app/app-schema.ts';

/** The sections in nav order: the section bar, All sections and ⌘K list them this way. */
export const APP_SECTION_ORDER: readonly Section[] = SECTION_VALUES;

/** Whether a string (a manifest's `nav.section`, say) names a section. */
export function isAppSection(value: string): value is Section {
  return (APP_SECTION_ORDER as readonly string[]).includes(value);
}

// A Map, not an object literal: `constructor` and friends must not resolve.
const SECTION_BY_SEGMENT: ReadonlyMap<string, Section> = new Map(
  APP_SECTION_ORDER.map((section) => [section, section] as const),
);

const SECTION_SEGMENT = /^\/organization\/[^/]+\/([^/?#]+)/;

/** The section a URL is in — its first segment under the org — or null outside them. */
export function appSectionForPath(pathname: string): Section | null {
  const segment = SECTION_SEGMENT.exec(pathname)?.[1];
  return segment ? (SECTION_BY_SEGMENT.get(segment) ?? null) : null;
}
