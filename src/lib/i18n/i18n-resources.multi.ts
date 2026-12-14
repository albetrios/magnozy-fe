import { manifest as authManifest } from '@/locales/en/auth.json';
import enCommon from '@/locales/en/common.json';
import enErrors from '@/locales/en/errors.json';
import enLayout from '@/locales/en/layout.json';
import { manifest as onboardingManifest } from '@/locales/en/onboarding.json';
import settingsShell from '@/locales/en/settings.json?shell';

import type { LocaleBuildProfile } from './build-config.ts';
import type { I18nLocale } from './locales.ts';
import { DEFAULT_LOCALE } from './locales.ts';
import { I18N_NAMESPACES, type I18nNamespace } from './namespaces.ts';

type NamespaceModule = { default: Record<string, unknown> };
type NamespaceLoaders = Record<I18nNamespace, () => Promise<NamespaceModule>>;

/**
 * Explicit per-locale loaders (not `import(\`…${locale}…\`)`).
 * Template globs can overwhelm Vitest's transform queue under the full suite
 * and starve unrelated lazy chunks (e.g. AppLayout sidebar Suspense).
 */
const NAMESPACE_LOADERS: Record<I18nLocale, NamespaceLoaders> = {
  en: {
    common: () => import('@/locales/en/common.json'),
    layout: () => import('@/locales/en/layout.json'),
    settings: () => import('@/locales/en/settings.json'),
    errors: () => import('@/locales/en/errors.json'),
    consent: () => import('@/locales/en/consent.json'),
    auth: () => import('@/locales/en/auth.json'),
    onboarding: () => import('@/locales/en/onboarding.json'),
    dashboard: () => import('@/locales/en/dashboard.json'),
    app: () => import('@/locales/en/app.json'),
    automations: () => import('@/locales/en/automations.json'),
    automationBuilder: () => import('@/locales/en/automationBuilder.json'),
    connect: () => import('@/locales/en/connect.json'),
    inbox: () => import('@/locales/en/inbox.json'),
    audience: () => import('@/locales/en/audience.json'),
    broadcasts: () => import('@/locales/en/broadcasts.json'),
  },
  es: {
    common: () => import('@/locales/es/common.json'),
    layout: () => import('@/locales/es/layout.json'),
    settings: () => import('@/locales/es/settings.json'),
    errors: () => import('@/locales/es/errors.json'),
    consent: () => import('@/locales/es/consent.json'),
    auth: () => import('@/locales/es/auth.json'),
    onboarding: () => import('@/locales/es/onboarding.json'),
    dashboard: () => import('@/locales/es/dashboard.json'),
    app: () => import('@/locales/es/app.json'),
    automations: () => import('@/locales/es/automations.json'),
    automationBuilder: () => import('@/locales/es/automationBuilder.json'),
    connect: () => import('@/locales/es/connect.json'),
    inbox: () => import('@/locales/es/inbox.json'),
    audience: () => import('@/locales/es/audience.json'),
    broadcasts: () => import('@/locales/es/broadcasts.json'),
  },
  zh: {
    common: () => import('@/locales/zh/common.json'),
    layout: () => import('@/locales/zh/layout.json'),
    settings: () => import('@/locales/zh/settings.json'),
    errors: () => import('@/locales/zh/errors.json'),
    consent: () => import('@/locales/zh/consent.json'),
    auth: () => import('@/locales/zh/auth.json'),
    onboarding: () => import('@/locales/zh/onboarding.json'),
    dashboard: () => import('@/locales/zh/dashboard.json'),
    app: () => import('@/locales/zh/app.json'),
    automations: () => import('@/locales/zh/automations.json'),
    automationBuilder: () => import('@/locales/zh/automationBuilder.json'),
    connect: () => import('@/locales/zh/connect.json'),
    inbox: () => import('@/locales/zh/inbox.json'),
    audience: () => import('@/locales/zh/audience.json'),
    broadcasts: () => import('@/locales/zh/broadcasts.json'),
  },
  fr: {
    common: () => import('@/locales/fr/common.json'),
    layout: () => import('@/locales/fr/layout.json'),
    settings: () => import('@/locales/fr/settings.json'),
    errors: () => import('@/locales/fr/errors.json'),
    consent: () => import('@/locales/fr/consent.json'),
    auth: () => import('@/locales/fr/auth.json'),
    onboarding: () => import('@/locales/fr/onboarding.json'),
    dashboard: () => import('@/locales/fr/dashboard.json'),
    app: () => import('@/locales/fr/app.json'),
    automations: () => import('@/locales/fr/automations.json'),
    automationBuilder: () => import('@/locales/fr/automationBuilder.json'),
    connect: () => import('@/locales/fr/connect.json'),
    inbox: () => import('@/locales/fr/inbox.json'),
    audience: () => import('@/locales/fr/audience.json'),
    broadcasts: () => import('@/locales/fr/broadcasts.json'),
  },
  de: {
    common: () => import('@/locales/de/common.json'),
    layout: () => import('@/locales/de/layout.json'),
    settings: () => import('@/locales/de/settings.json'),
    errors: () => import('@/locales/de/errors.json'),
    consent: () => import('@/locales/de/consent.json'),
    auth: () => import('@/locales/de/auth.json'),
    onboarding: () => import('@/locales/de/onboarding.json'),
    dashboard: () => import('@/locales/de/dashboard.json'),
    app: () => import('@/locales/de/app.json'),
    automations: () => import('@/locales/de/automations.json'),
    automationBuilder: () => import('@/locales/de/automationBuilder.json'),
    connect: () => import('@/locales/de/connect.json'),
    inbox: () => import('@/locales/de/inbox.json'),
    audience: () => import('@/locales/de/audience.json'),
    broadcasts: () => import('@/locales/de/broadcasts.json'),
  },
  ja: {
    common: () => import('@/locales/ja/common.json'),
    layout: () => import('@/locales/ja/layout.json'),
    settings: () => import('@/locales/ja/settings.json'),
    errors: () => import('@/locales/ja/errors.json'),
    consent: () => import('@/locales/ja/consent.json'),
    auth: () => import('@/locales/ja/auth.json'),
    onboarding: () => import('@/locales/ja/onboarding.json'),
    dashboard: () => import('@/locales/ja/dashboard.json'),
    app: () => import('@/locales/ja/app.json'),
    automations: () => import('@/locales/ja/automations.json'),
    automationBuilder: () => import('@/locales/ja/automationBuilder.json'),
    connect: () => import('@/locales/ja/connect.json'),
    inbox: () => import('@/locales/ja/inbox.json'),
    audience: () => import('@/locales/ja/audience.json'),
    broadcasts: () => import('@/locales/ja/broadcasts.json'),
  },
  pt: {
    common: () => import('@/locales/pt/common.json'),
    layout: () => import('@/locales/pt/layout.json'),
    settings: () => import('@/locales/pt/settings.json'),
    errors: () => import('@/locales/pt/errors.json'),
    consent: () => import('@/locales/pt/consent.json'),
    auth: () => import('@/locales/pt/auth.json'),
    onboarding: () => import('@/locales/pt/onboarding.json'),
    dashboard: () => import('@/locales/pt/dashboard.json'),
    app: () => import('@/locales/pt/app.json'),
    automations: () => import('@/locales/pt/automations.json'),
    automationBuilder: () => import('@/locales/pt/automationBuilder.json'),
    connect: () => import('@/locales/pt/connect.json'),
    inbox: () => import('@/locales/pt/inbox.json'),
    audience: () => import('@/locales/pt/audience.json'),
    broadcasts: () => import('@/locales/pt/broadcasts.json'),
  },
  ar: {
    common: () => import('@/locales/ar/common.json'),
    layout: () => import('@/locales/ar/layout.json'),
    settings: () => import('@/locales/ar/settings.json'),
    errors: () => import('@/locales/ar/errors.json'),
    consent: () => import('@/locales/ar/consent.json'),
    auth: () => import('@/locales/ar/auth.json'),
    onboarding: () => import('@/locales/ar/onboarding.json'),
    dashboard: () => import('@/locales/ar/dashboard.json'),
    app: () => import('@/locales/ar/app.json'),
    automations: () => import('@/locales/ar/automations.json'),
    automationBuilder: () => import('@/locales/ar/automationBuilder.json'),
    connect: () => import('@/locales/ar/connect.json'),
    inbox: () => import('@/locales/ar/inbox.json'),
    audience: () => import('@/locales/ar/audience.json'),
    broadcasts: () => import('@/locales/ar/broadcasts.json'),
  },
  hi: {
    common: () => import('@/locales/hi/common.json'),
    layout: () => import('@/locales/hi/layout.json'),
    settings: () => import('@/locales/hi/settings.json'),
    errors: () => import('@/locales/hi/errors.json'),
    consent: () => import('@/locales/hi/consent.json'),
    auth: () => import('@/locales/hi/auth.json'),
    onboarding: () => import('@/locales/hi/onboarding.json'),
    dashboard: () => import('@/locales/hi/dashboard.json'),
    app: () => import('@/locales/hi/app.json'),
    automations: () => import('@/locales/hi/automations.json'),
    automationBuilder: () => import('@/locales/hi/automationBuilder.json'),
    connect: () => import('@/locales/hi/connect.json'),
    inbox: () => import('@/locales/hi/inbox.json'),
    audience: () => import('@/locales/hi/audience.json'),
    broadcasts: () => import('@/locales/hi/broadcasts.json'),
  },
  ko: {
    common: () => import('@/locales/ko/common.json'),
    layout: () => import('@/locales/ko/layout.json'),
    settings: () => import('@/locales/ko/settings.json'),
    errors: () => import('@/locales/ko/errors.json'),
    consent: () => import('@/locales/ko/consent.json'),
    auth: () => import('@/locales/ko/auth.json'),
    onboarding: () => import('@/locales/ko/onboarding.json'),
    dashboard: () => import('@/locales/ko/dashboard.json'),
    app: () => import('@/locales/ko/app.json'),
    automations: () => import('@/locales/ko/automations.json'),
    automationBuilder: () => import('@/locales/ko/automationBuilder.json'),
    connect: () => import('@/locales/ko/connect.json'),
    inbox: () => import('@/locales/ko/inbox.json'),
    audience: () => import('@/locales/ko/audience.json'),
    broadcasts: () => import('@/locales/ko/broadcasts.json'),
  },
  it: {
    common: () => import('@/locales/it/common.json'),
    layout: () => import('@/locales/it/layout.json'),
    settings: () => import('@/locales/it/settings.json'),
    errors: () => import('@/locales/it/errors.json'),
    consent: () => import('@/locales/it/consent.json'),
    auth: () => import('@/locales/it/auth.json'),
    onboarding: () => import('@/locales/it/onboarding.json'),
    dashboard: () => import('@/locales/it/dashboard.json'),
    app: () => import('@/locales/it/app.json'),
    automations: () => import('@/locales/it/automations.json'),
    automationBuilder: () => import('@/locales/it/automationBuilder.json'),
    connect: () => import('@/locales/it/connect.json'),
    inbox: () => import('@/locales/it/inbox.json'),
    audience: () => import('@/locales/it/audience.json'),
    broadcasts: () => import('@/locales/it/broadcasts.json'),
  },
};

/** Load deferred copy for one runtime-selected language. */
export async function loadLocaleNamespace(
  locale: I18nLocale,
  ns: I18nNamespace,
): Promise<Record<string, unknown>> {
  return (await NAMESPACE_LOADERS[locale][ns]()).default;
}

/** Bundled UI locale the locale store recovers to, from resources already in the build, when applying a preference fails. */
export const I18N_BUILD_UI_LOCALE: I18nLocale = DEFAULT_LOCALE;

type NamespaceResources = Record<I18nNamespace, Record<string, unknown>>;

/** Immediate English shells; route content loads with its owning surface. */
export function getBootstrapResources(): Record<string, Partial<NamespaceResources>> {
  return {
    [DEFAULT_LOCALE]: {
      [I18N_NAMESPACES.common]: enCommon,
      [I18N_NAMESPACES.layout]: enLayout,
      [I18N_NAMESPACES.errors]: enErrors,
      [I18N_NAMESPACES.auth]: { manifest: authManifest },
      [I18N_NAMESPACES.onboarding]: { manifest: onboardingManifest },
      [I18N_NAMESPACES.settings]: settingsShell,
    },
  };
}

/** Runtime locale profile — only defined for single-locale builds. */
export function getBuildLocaleProfile(): LocaleBuildProfile | null {
  return null;
}
