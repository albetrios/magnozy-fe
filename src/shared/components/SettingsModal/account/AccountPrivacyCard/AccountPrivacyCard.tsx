import { useTranslation } from 'react-i18next';

import { platformConfig } from '@/core/config/env.ts';
import {
  CONSENT_KEYS,
  CONSENT_NS,
} from '@/shared/components/ConsentBanner/consent-banner.constants.ts';
import { saveConsentPreferences } from '@/shared/components/ConsentBanner/save-consent-preferences.ts';
import {
  SettingsPageSection,
  SettingsRow,
  SettingsRows,
  SettingsSwitch,
  SettingsTile,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Eye, ShieldCheck } from '@/shared/icons/index.ts';
import {
  isGlobalPrivacyControlOn,
  selectAnalyticsAllowed,
  useConsentStore,
} from '@/shared/store/useConsentStore/index.ts';

/**
 * Settings › Account › Privacy: this browser's cookie settings in the settings card language
 * (a section with rows, as Account information draws them) — Necessary (Required) and Analytics (a switch that saves at once), when the
 * answer was saved, and the policy. The signed-in counterpart of the signed-out frame's "Privacy
 * choices" (D12). Off stops PostHog and Sentry's session recording at once; error reports run
 * either way. Under Global Privacy Control the switch is locked off and says why (D6).
 */
export function AccountPrivacyCard() {
  const { t } = useTranslation(SETTINGS_NS);
  const { t: tConsent } = useTranslation(CONSENT_NS);
  const keys = SETTINGS_KEYS.panels.account;
  const { formatDate } = useLocaleFormat();
  const analytics = useConsentStore(selectAnalyticsAllowed);
  const answered = useConsentStore((s) => s.preferences !== null);
  const decidedAt = useConsentStore((s) => s.decidedAt);
  const globalPrivacyControl = isGlobalPrivacyControlOn();

  const onCheckedChange = (checked: boolean) =>
    saveConsentPreferences({ analytics: checked }, 'settings');

  const status =
    answered && decidedAt
      ? t(keys.consentSavedOn, { date: formatDate(decidedAt) })
      : t(keys.consentUnanswered);

  return (
    <SettingsPageSection
      title={t(keys.privacyTitle)}
      description={t(keys.privacyDescription)}
      data-testid="account-privacy"
    >
      <SettingsRows>
        <SettingsRow
          inlineActions
          data-testid="account-privacy-necessary"
          tile={<SettingsTile index={2} icon={ShieldCheck} />}
          title={tConsent(CONSENT_KEYS.necessaryTitle)}
          sub={tConsent(CONSENT_KEYS.necessaryDescription)}
          actions={
            <ConsentSwitch
              label={tConsent(CONSENT_KEYS.necessaryTitle)}
              status={tConsent(CONSENT_KEYS.required)}
              checked
              disabled
              testId="account-privacy-necessary-switch"
            />
          }
        />
        <SettingsRow
          inlineActions
          data-testid="account-privacy-analytics"
          tile={<SettingsTile index={0} icon={Eye} />}
          title={tConsent(CONSENT_KEYS.analyticsTitle)}
          sub={
            <>
              {tConsent(CONSENT_KEYS.analyticsDescription)}
              <span className="block" data-testid="account-privacy-status">
                {status}
              </span>
            </>
          }
          actions={
            <ConsentSwitch
              label={tConsent(CONSENT_KEYS.analyticsTitle)}
              status={tConsent(analytics ? CONSENT_KEYS.on : CONSENT_KEYS.off)}
              checked={analytics}
              disabled={globalPrivacyControl}
              onCheckedChange={onCheckedChange}
              testId="account-privacy-analytics-switch"
            />
          }
        />
      </SettingsRows>
      {globalPrivacyControl ? (
        <p
          className="text-muted-foreground mt-2 text-xs leading-[1.45]"
          data-testid="consent-gpc-note"
        >
          {tConsent(CONSENT_KEYS.gpcNote)}
        </p>
      ) : null}
      {platformConfig.privacyPolicyUrl ? (
        <a
          href={platformConfig.privacyPolicyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground text-body mt-2 inline-block font-medium underline underline-offset-4"
          data-testid="account-privacy-policy"
        >
          {t(keys.privacyPolicyLink)}
        </a>
      ) : null}
    </SettingsPageSection>
  );
}

/** A category's state ("Required" / "On" / "Off") and its switch, at the row's end. */
function ConsentSwitch({
  label,
  status,
  checked,
  disabled = false,
  onCheckedChange,
  testId,
}: {
  label: string;
  status: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  testId: string;
}) {
  return (
    <>
      <span className="text-muted-foreground text-xs font-medium" aria-hidden="true">
        {status}
      </span>
      <SettingsSwitch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        aria-label={label}
        data-testid={testId}
      />
    </>
  );
}
