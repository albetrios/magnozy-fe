import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { type AppIcon, Mail, Megaphone, Play } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import type { TriggerType } from '../../../../shared/automation-contracts.ts';
import {
  AUTOMATIONS_NS,
  TRIGGER_COPY_KEYS,
} from '../../../../shared/automations-i18n.ts';
import { StartPicker } from '../../../../shared/components/StartPicker/index.ts';
import { placeOfTrigger } from '../../../../shared/start-catalog.ts';
import { triggerLook } from '../../../../shared/trigger-catalog.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { AlsoStartFrom } from './AlsoStartFrom.tsx';
import { startBoundValuesFor } from './change-start.model.ts';

/**
 * The trigger card's own glyphs where the prototype's card differs from the list sticker
 * (FW_FAMS opts: a comment is a megaphone, a DM keyword a mail, a Live comment a play).
 */
const CARD_ICON: Partial<Record<TriggerType, AppIcon>> = {
  comment: Megaphone,
  dm_keyword: Mail,
  live_comment: Play,
};

/** Props for the builder's trigger section: the account handle and the preview hover hand-off. */
export interface TriggerSectionProps {
  handle: string | null;
  onHover?: SectionHover;
}

/**
 * "This automation starts when": the trigger card with "Change" (the start picker in switch
 * mode — the messages are kept, what the new start cannot use is cleared) and "Also start
 * from" (more ways in). The date window has its own row after the keywords (WindowSection), as
 * in the prototype.
 */
export function TriggerSection({ handle, onHover }: TriggerSectionProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { t: tList } = useTranslation(AUTOMATIONS_NS);
  const { getValues, setValue } = useFormContext<BuilderValues>();
  const [trigger, setTrigger] = useBuilderField('triggerType');
  const [picking, setPicking] = useState(false);
  const look = triggerLook(trigger);
  const tone = look.tone;
  const Icon = CARD_ICON[trigger] ?? look.icon;

  return (
    <SectionShell
      step="trigger"
      icon={<Play />}
      title={t(KEYS.trigger.title)}
      onHover={onHover}
    >
      <div data-slot="card" className="bg-card flex flex-col rounded-lg border p-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className={cn(
              'flex size-10 flex-none items-center justify-center rounded-xl',
              TONE_CLASSES[tone].surface,
            )}
          >
            <Icon className="size-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{t(KEYS.triggerCard(trigger))}</p>
            <p className="text-muted-foreground text-[0.78125rem]">
              {t(KEYS.triggerSub(trigger), {
                defaultValue: tList(TRIGGER_COPY_KEYS.caption(trigger)),
              })}
            </p>
          </div>
          <button
            type="button"
            data-testid={IDS.change}
            data-slot="pill"
            aria-label={t(KEYS.trigger.changeAria)}
            onClick={() => setPicking(true)}
            className="hover:bg-muted h-8 rounded-full border px-3 text-[0.8125rem] font-semibold"
          >
            {t(KEYS.trigger.change)}
          </button>
        </div>
        <AlsoStartFrom trigger={trigger} />
      </div>
      {picking ? (
        <StartPicker
          open
          mode="switch"
          handle={handle}
          initialPlace={placeOfTrigger(trigger)}
          onOpenChange={setPicking}
          onPick={(option) => {
            const kept = startBoundValuesFor(getValues(), option.seed.trigger);
            for (const name of Object.keys(kept) as (keyof typeof kept)[]) {
              setValue(name, kept[name], { shouldDirty: true });
            }
            setTrigger(option.seed.trigger);
            setPicking(false);
            notify.success(t(KEYS.toast.startChanged));
          }}
        />
      ) : null}
    </SectionShell>
  );
}
