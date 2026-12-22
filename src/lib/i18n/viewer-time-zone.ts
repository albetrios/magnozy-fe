import { resolvedTimeZone, type TimeZonePreference } from './intl-config.ts';

/**
 * The IANA zone the viewer reads times in: their Appearance choice, else this device's own.
 * What a picked date and time must be read in, so it means what every screen then shows.
 */
export function viewerTimeZone(preference: TimeZonePreference): string {
  return (
    resolvedTimeZone(preference) ?? new Intl.DateTimeFormat().resolvedOptions().timeZone
  );
}
