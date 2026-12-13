import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { type AppIcon, Camera, Check, Mail, Plus } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { moreWaysFor } from './also-start.model.ts';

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
 * "✓ Story reply". The choice is held on the page only.
 *
 * // REPLACE_WITH_API: PATCH /api/v1/app/automations/{id} — `extra_triggers: string[]`; meepzo-be
 * runs one trigger per automation today, so the chips are not saved.
 */
export function AlsoStartFrom({ trigger }: AlsoStartFromProps) {
  const { t } = useTranslation(BUILDER_NS);
  const [added, setAdded] = useState<readonly string[]>([]);
  const ways = moreWaysFor(trigger);
  if (ways.length === 0) return null;
  const toggle = (way: string) =>
    setAdded((current) =>
      current.includes(way) ? current.filter((item) => item !== way) : [...current, way],
    );
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
      <span className="text-muted-foreground text-xs font-semibold">
        {t(KEYS.also.also)}
      </span>
      {ways.map((way) => {
        const on = added.includes(way);
        const label = t(KEYS.way(way));
        const Mark = on ? Check : Plus;
        const look = WAY_LOOK[way];
        return (
          <button
            key={way}
            type="button"
            aria-pressed={on}
            aria-label={t(on ? KEYS.also.alsoRemove : KEYS.also.alsoAdd, { way: label })}
            data-testid={IDS.also(way)}
            onClick={() => toggle(way)}
            data-slot="pill"
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full border ps-1 pe-2.5 text-[0.8125rem] font-semibold transition-colors',
              on
                ? 'border-primary bg-tone-lavender/60 text-foreground'
                : 'text-foreground hover:bg-muted',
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
