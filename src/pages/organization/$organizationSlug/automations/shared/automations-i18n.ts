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

/** The post popover's copy (`automations.json › postMedia`) — the list row and the builder. */
export const POST_MEDIA_KEYS = {
  kind: (kind: 'reel' | 'video' | 'carousel' | 'photo' | 'story') =>
    `postMedia.kind.${kind}`,
  play: 'postMedia.play',
  view: 'postMedia.view',
  playTip: 'postMedia.playTip',
  viewTip: 'postMedia.viewTip',
  open: 'postMedia.open',
  noVideo: 'postMedia.noVideo',
  pause: 'postMedia.pause',
  playNamed: 'postMedia.playNamed',
  pauseNamed: 'postMedia.pauseNamed',
} as const;
