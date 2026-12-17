import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { type AppIcon, Camera, Check, Mail, Plus } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { AlsoStartFrom as AlsoWay } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { moreWaysFor, wayTrigger } from './also-start.model.ts';

/** Each extra start's sticker on its chip (H:3855): camera on blush, mail on mint. */
const WAY_LOOK: Readonly<Record<string, { icon: AppIcon; tone: 'blush' | 'mint' }>> = {
  story_reply: { icon: Camera, tone: 'blush' },
  dm_keyword: { icon: Mail, tone: 'mint' },
};

/** Props for "Also start from": the automation's current start. */
export interface AlsoStartFromProps {
  trigger: string;
}

/**
 * "Also start from" chips under the trigger card: a dashed "+ Story reply" turns into a filled
 * "✓ Story reply". The choice is the automation's own `also_start_from`, saved with it — one
 * automation answering more ways in, not a copy per way.
 */
export function AlsoStartFrom({ trigger }: AlsoStartFromProps) {
  const { t } = useTranslation(BUILDER_NS);
  const [added, setAdded] = useBuilderField('alsoStartFrom');
  const ways = moreWaysFor(trigger);
  if (ways.length === 0) return null;
  const toggle = (way: AlsoWay) =>
    setAdded(
      added.includes(way) ? added.filter((item) => item !== way) : [...added, way],
    );
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
      <span className="text-muted-foreground text-xs font-semibold">
        {t(KEYS.also.also)}
      </span>
      {ways.map((way) => {
        const on = added.includes(way);
        const shown = wayTrigger(way);
        const label = t(KEYS.way(shown));
        const Mark = on ? Check : Plus;
        const look = WAY_LOOK[shown];
        return (
          <button
            key={way}
            type="button"
            aria-pressed={on}
            aria-label={t(on ? KEYS.also.alsoRemove : KEYS.also.alsoAdd, { way: label })}
            data-testid={IDS.also(shown)}
            onClick={() => toggle(way)}
            data-slot="pill"
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full border ps-1 pe-2.5 text-[0.8125rem] font-semibold transition-colors',
              on
                ? 'border-primary bg-tone-lavender/60 text-foreground'
                : 'text-foreground hover:bg-muted border-dashed',
            )}
          >
            {look ? (
              <span
                aria-hidden
                className={cn(
                  'flex size-6 items-center justify-center rounded-md',
                  TONE_CLASSES[look.tone].surface,
                )}
              >
                <look.icon className="size-3.5" />
              </span>
            ) : null}
            {label}
            <Mark className="text-muted-foreground size-3.5" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
