import { useTranslation } from 'react-i18next';

import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  EMAIL_ROWS,
  type EmailRow,
  rowState,
} from '@/shared/components/SettingsModal/account/notifications/notification-kinds.ts';
import {
  useEmailKinds,
  useSaveEmailRow,
} from '@/shared/components/SettingsModal/account/notifications/useEmailNotifications.ts';
import {
  SettingsNote,
  SettingsPageBody,
  SettingsPageSection,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { notify } from '@/shared/notify/index.ts';

const K = SETTINGS_KEYS.panels.notifications;

/**
 * Settings › Notifications (L42; H:7599–7603): one Email matrix, eight rows in the drop's
 * order, each switch saving as it flips ("{Kind} by Email"); a failed save moves the
 * switch back with "Couldn't save. Try again". Rows map onto meepzo-be's kinds in
 * `notification-kinds.ts`; billing email is locked on by the server. Descriptions hide
 * below 900px (md).
 */
export function AccountNotificationsPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const kinds = useEmailKinds();
  const save = useSaveEmailRow();
  const channel = t(K.column);

  const flip = (row: EmailRow, enabled: boolean) =>
    save.mutate({ row, enabled }, { onError: () => notify.error(t(K.saveFailed)) });

  return (
    <div data-testid="settings-section-notifications">
      <SettingsSectionHeader section="notifications" />
      <SettingsPageBody>
        <SettingsPageSection
          title={t(K.emailTitle)}
          description={t(K.emailDescription)}
          data-testid="notifications-email"
        >
          {kinds.isPending ? <PanelSkeleton testId="notifications-loading" /> : null}
          {kinds.isError ? (
            <div className="mt-3" data-testid="notifications-error">
              <RetryError
                message={t(K.loadFailed)}
                onRetry={() => void kinds.refetch()}
                isRetrying={kinds.isFetching}
              />
            </div>
          ) : null}
          {kinds.isSuccess ? (
            <table
              aria-label={t(K.emailTitle)}
              className="mt-3.5 w-full border-collapse"
              data-testid="notifications-matrix"
            >
              <thead>
                <tr className="border-b">
                  <th scope="col" className="sr-only">
                    {t(K.kindHeader)}
                  </th>
                  <th
                    scope="col"
                    className="text-muted-foreground w-18 pb-2 text-center font-mono text-[0.6875rem] font-medium tracking-[0.08em] uppercase"
                  >
                    {channel}
                  </th>
                </tr>
              </thead>
              <tbody>
                {EMAIL_ROWS.map((row) => {
                  const state = rowState(kinds.data, row);
                  const label = t(K.rows[row]);
                  return (
                    <tr
                      key={row}
                      className="border-b last:border-b-0"
                      data-testid={`notifications-row-${row}`}
                    >
                      <th scope="row" className="py-3 pe-3 text-start font-normal">
                        <span className="block text-[0.9375rem] font-semibold">
                          {label}
                        </span>
                        <span className="text-muted-foreground block text-[0.8125rem] max-[56.25rem]:hidden">
                          {state.locked ? t(K.lockedSub) : t(K.rows[`${row}Sub`])}
                        </span>
                      </th>
                      <td className="w-18 py-3 text-center">
                        <Switch
                          checked={state.enabled}
                          disabled={state.locked}
                          aria-label={t(K.switchAria, { kind: label, channel })}
                          onCheckedChange={(next) => flip(row, next)}
                          data-testid={`notifications-switch-${row}`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : null}
          <SettingsNote>{t(K.saveNote)}</SettingsNote>
        </SettingsPageSection>
      </SettingsPageBody>
    </div>
  );
}
