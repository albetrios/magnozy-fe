import { useTranslation } from 'react-i18next';

import { useApiKeys } from '@/shared/hooks/useApiKeys/index.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { useMembers } from '@/shared/hooks/useMembers/index.ts';
import { useSessions } from '@/shared/hooks/useSessions/index.ts';

import { EMAIL_ROWS, rowState } from './account/notifications/notification-kinds.ts';
import { useEmailKinds } from './account/notifications/useEmailNotifications.ts';
import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';
import type { SettingsSection } from './settings-sections.ts';

/** The sections whose phone-list value is a count read from the section's own list. */
export type SettingsNavCountSection =
  'sessions' | 'notifications' | 'members' | 'api-keys';

/** A whole list's length, or nothing while it is unread. */
function listCount(rows: readonly unknown[] | undefined): string {
  return rows ? String(rows.length) : '';
}

/** A paged list's length, or nothing while its first page is unread or more pages follow. */
function pagedListCount(list: {
  firstPage: unknown;
  rows: readonly unknown[];
  hasNextPage: boolean;
}): string {
  if (!list.firstPage || list.hasNextPage) return '';
  return String(list.rows.length);
}

/**
 * The phone Settings list's counts (H:7547 `VAL`): Sessions = your sessions, Email
 * notifications = "6 on", Members = the workspace's members, API keys = its keys. The
 * values show on phones only, so only there are the lists read — each through the
 * section's own query, so opening the page after reuses it; a section the list does
 * not show is never read. Elsewhere they come from the cache alone.
 */
export function useSettingsNavCounts(
  visible: ReadonlySet<SettingsSection>,
): Record<SettingsNavCountSection, string> {
  const { t } = useTranslation(SETTINGS_NS);
  const phone = !useMediaQuery(MEDIA_QUERIES.desktop);
  const read = (section: SettingsNavCountSection) => phone && visible.has(section);
  const sessions = useSessions({ enabled: read('sessions') });
  const kinds = useEmailKinds({ enabled: read('notifications') });
  // The members list is read across the app (home, inbox, settings): its cache is shared.
  const members = useMembers();
  const keys = useApiKeys({}, { enabled: read('api-keys') });
  const on = kinds.data
    ? EMAIL_ROWS.filter((row) => rowState(kinds.data, row).enabled).length
    : null;
  const memberCount = pagedListCount(members);
  return {
    sessions: listCount(sessions.data),
    notifications:
      on === null ? '' : t(SETTINGS_KEYS.nav.values.notificationsOn, { count: on }),
    members: visible.has('members') ? memberCount : '',
    'api-keys': pagedListCount(keys),
  };
}
