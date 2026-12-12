/** Registered i18next namespaces — one per route island or shared domain. */
export const I18N_NAMESPACES = {
  common: 'common',
  layout: 'layout',
  settings: 'settings',
  errors: 'errors',
  consent: 'consent',
  onboarding: 'onboarding',
  auth: 'auth',
  dashboard: 'dashboard',
  app: 'app',
  automations: 'automations',
  automationBuilder: 'automationBuilder',
  connect: 'connect',
  inbox: 'inbox',
  audience: 'audience',
  broadcasts: 'broadcasts',
} as const;

/** Name of one i18next translation namespace registered in `I18N_NAMESPACES`. */
export type I18nNamespace = (typeof I18N_NAMESPACES)[keyof typeof I18N_NAMESPACES];
