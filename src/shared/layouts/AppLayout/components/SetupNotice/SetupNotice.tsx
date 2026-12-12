import { useTranslation } from 'react-i18next';

import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { Clock } from '@/shared/icons/index.ts';
import { NoticePill } from '@/shared/layouts/AppLayout/components/NoticePill/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';

/**
 * "This workspace is still being set up" (shell.md › System banner, H:8091): for a member who
 * cannot connect an account (no `channel-account:manage`) while the team workspace has none —
 * once the accounts have loaded, never while they load or failed. A member who can connect gets
 * the connect flow on the screens instead.
 */
export function SetupNotice({ index = 0 }: { index?: number }) {
  const { t } = useTranslation(LAYOUT_NS);
  const { accounts, isLoading, isError } = useChannelAccounts();
  const canRead = useCan({
    permission: 'channel-account:read',
    teamOrganizationOnly: true,
  });
  const canConnect = useCan({
    permission: 'channel-account:manage',
    teamOrganizationOnly: true,
  });
  if (!canRead || canConnect || isLoading || isError || accounts.length > 0) return null;
  return (
    <NoticePill
      icon={Clock}
      tone="mint"
      title={t(LAYOUT_KEYS.app.shell.setupTitle)}
      sub={t(LAYOUT_KEYS.app.shell.setupSub)}
      index={index}
      testId="setup-notice"
    />
  );
}
