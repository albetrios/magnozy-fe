import { useParams, useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useCan } from '@/shared/hooks/useCan/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { broadcastsHref } from '../../broadcasts-links.ts';
import { useBroadcastsSearch } from '../useBroadcastsSearch/index.ts';

/**
 * The editor routes' gate and exit. Viewers who reach the editor (a shared
 * link, the URL) get "Viewers can't edit broadcasts" and land on the list
 * (broadcasts.md › Access); the check waits for the workspace's permissions.
 * `close` returns to the list with its search.
 */
export function useEditorAccess(): {
  canWrite: boolean;
  close: () => void;
  organizationSlug: string;
  searchString: string;
} {
  const { t } = useTranslation(BROADCASTS_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const organizationSlug = params.organizationSlug ?? '';
  const router = useRouter();
  const { searchString } = useBroadcastsSearch();
  const canWrite = useCan({ permission: 'automation:update' });
  const resolved = useOrganizationStore((state) => state.permissionsResolved);
  const denied = resolved && !canWrite;
  useEffect(() => {
    if (!denied) return;
    notify.info(t(BROADCASTS_KEYS.viewerNoEdit));
    void router.navigate({
      href: broadcastsHref(organizationSlug, searchString),
      replace: true,
    });
  }, [denied, organizationSlug, router, searchString, t]);
  return {
    canWrite,
    organizationSlug,
    searchString,
    close: () =>
      void router.navigate({ href: broadcastsHref(organizationSlug, searchString) }),
  };
}
