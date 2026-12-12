import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/**
 * The automations family's copy namespace — the list, the create picker and Connect read
 * it; the builder has its own (`automationBuilder`). Family-shared so child islands reach it
 * without importing their parent page's constants.
 */
export const AUTOMATIONS_NS = I18N_NAMESPACES.automations;

/** The trigger copy every automations screen shows (`automations.json › trigger`). */
export const TRIGGER_COPY_KEYS = {
  where: (type: string) => `trigger.${type}.where`,
  caption: (type: string) => `trigger.${type}.caption`,
} as const;
