import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/** The app shell's vocabulary namespace — section names, clock words and tone names. */
export const APP_NS = I18N_NAMESPACES.app;

/** Keys in the `app` namespace. */
export const APP_KEYS = {
  sections: {
    automations: {
      label: 'sections.automations.label',
      description: 'sections.automations.description',
    },
    inbox: {
      label: 'sections.inbox.label',
      description: 'sections.inbox.description',
    },
    audience: {
      label: 'sections.audience.label',
      description: 'sections.audience.description',
    },
    broadcasts: {
      label: 'sections.broadcasts.label',
      description: 'sections.broadcasts.description',
    },
    dashboard: {
      label: 'sections.dashboard.label',
      description: 'sections.dashboard.description',
    },
  },
  clock: {
    /** "Today 11:30 am". */
    todayTime: 'clock.todayTime',
    dayTime: 'clock.dayTime',
  },
  /** Each tone's name — a colour swatch's accessible name. */
  tones: {
    butter: 'tones.butter',
    lavender: 'tones.lavender',
    sky: 'tones.sky',
    sage: 'tones.sage',
    blush: 'tones.blush',
    mint: 'tones.mint',
    peach: 'tones.peach',
    plum: 'tones.plum',
    lime: 'tones.lime',
    slate: 'tones.slate',
    stone: 'tones.stone',
  },
} as const;
